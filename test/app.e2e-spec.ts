import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { hashPassword } from '../src/auth/password';

/**
 * Fluxo completo contra um banco PostgreSQL real, com as migrations aplicadas.
 * Exige DATABASE_URL apontando para um banco descartável: os registros criados
 * aqui são removidos no fim, mas não rode contra produção.
 *
 *   DATABASE_URL=postgresql://... npm run test:e2e
 */
type Body = { id: number; entryYear?: number; researchId?: number };

describe.skipIf(!process.env.DATABASE_URL)('API (e2e)', () => {
  let app: NestExpressApplication;
  let auth: { Authorization: string };
  const http = () => app.getHttpServer() as App;
  const ids = { research: 0, member: 0, project: 0, coordinator: 0, news: 0 };

  beforeAll(async () => {
    Object.assign(process.env, {
      JWT_SECRET:
        process.env.JWT_SECRET ?? 'segredo-e2e-com-pelo-menos-32-caracteres',
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD_HASH: await hashPassword('senha-e2e'),
    });

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    setupApp(app);
    await app.init();

    const res = await request(http())
      .post('/auth/login')
      .send({ username: 'admin', password: 'senha-e2e' })
      .expect(200);
    auth = {
      Authorization: `Bearer ${(res.body as { accessToken: string }).accessToken}`,
    };
  });

  afterAll(async () => {
    await app?.close();
  });

  it('cria pesquisa, membro, projeto e coordenador', async () => {
    let res = await request(http())
      .post('/researches')
      .set(auth)
      .send({ title: 'E2E' })
      .expect(201);
    ids.research = (res.body as Body).id;

    res = await request(http())
      .post('/members')
      .set(auth)
      .send({
        name: 'Membro E2E',
        entryYear: 2024,
        researchesId: [ids.research],
      })
      .expect(201);
    ids.member = (res.body as Body).id;
    expect((res.body as Body).entryYear).toBe(2024);

    res = await request(http())
      .post('/projects')
      .set(auth)
      .send({
        title: 'Projeto E2E',
        description: 'D',
        year: 2025,
        researchId: ids.research,
        membersId: [ids.member],
      })
      .expect(201);
    ids.project = (res.body as Body).id;
    expect((res.body as Body).researchId).toBe(ids.research);

    res = await request(http())
      .post('/coordinators')
      .set(auth)
      .send({ memberId: ids.member, position: 'P', description: 'D' })
      .expect(201);
    ids.coordinator = (res.body as Body).id;
  });

  it('lê os registros e as buscas', async () => {
    const member = await request(http())
      .get(`/members/${ids.member}`)
      .expect(200);
    expect((member.body as { researches: Body[] }).researches).toEqual([
      expect.objectContaining({ id: ids.research }),
    ]);

    const researchMembers = await request(http())
      .get(`/researches/${ids.research}/members`)
      .expect(200);
    expect(researchMembers.body).toEqual([
      expect.objectContaining({ id: ids.member }),
    ]);

    await request(http()).get(`/projects/${ids.project}`).expect(200);
    await request(http())
      .get(`/researches/${ids.research}/projects`)
      .expect(200);

    const byTitle = await request(http())
      .get('/projects/title?title=Projeto%20E2E')
      .expect(200);
    expect(byTitle.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: ids.project })]),
    );

    const byMember = await request(http())
      .get('/projects/member?name=Membro%20E2E')
      .expect(200);
    expect(byMember.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: ids.project })]),
    );

    const coordinator = await request(http())
      .get('/coordinators/name?name=membro%20e2e')
      .expect(200);
    expect((coordinator.body as Body).id).toBe(ids.coordinator);
  });

  it('traduz erros do banco em 4xx', async () => {
    await request(http()).get('/members/999999').expect(404);
    await request(http())
      .patch('/members/999999')
      .set(auth)
      .send({ name: 'X' })
      .expect(404);
    await request(http())
      .post('/coordinators')
      .set(auth)
      .send({ memberId: ids.member, position: 'P', description: 'D' })
      .expect(409);
    await request(http())
      .post('/projects')
      .set(auth)
      .send({ title: 'T', description: 'D', year: 2025, researchId: 999999 })
      .expect(400);
    await request(http())
      .post('/members')
      .set(auth)
      .send({ name: 'X', researchesId: [999999] })
      .expect(400);
    await request(http())
      .delete(`/researches/${ids.research}`)
      .set(auth)
      .expect(409);
  });

  it('aceita publishedAt só com a data', async () => {
    const res = await request(http())
      .post('/news')
      .set(auth)
      .send({
        title: 'T',
        summary: 'S',
        category: 'C',
        publishedAt: '2026-09-28',
      })
      .expect(201);
    ids.news = (res.body as Body).id;
  });

  it('remove tudo na ordem dos vínculos', async () => {
    await request(http()).delete(`/news/${ids.news}`).set(auth).expect(200);
    await request(http())
      .delete(`/coordinators/${ids.coordinator}`)
      .set(auth)
      .expect(200);
    await request(http())
      .delete(`/projects/${ids.project}/delete`)
      .set(auth)
      .expect(409);
    await request(http())
      .patch(`/projects/${ids.project}`)
      .set(auth)
      .send({ membersId: [] })
      .expect(200);
    await request(http())
      .delete(`/projects/${ids.project}/delete`)
      .set(auth)
      .expect(200);
    await request(http())
      .delete(`/members/${ids.member}`)
      .set(auth)
      .expect(409);
    await request(http())
      .patch(`/members/${ids.member}`)
      .set(auth)
      .send({ researchesId: [] })
      .expect(200);
    await request(http())
      .delete(`/members/${ids.member}`)
      .set(auth)
      .expect(200);
    await request(http())
      .delete(`/researches/${ids.research}`)
      .set(auth)
      .expect(200);
  });
});
