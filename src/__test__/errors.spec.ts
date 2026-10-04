import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
  vi,
} from 'vitest';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../app.module';
import { setupApp } from '../app.setup';
import { toHttpException } from '../common/prisma-exception.filter';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { hashPassword } from '../auth/password';

function prismaError(code: string, meta: Record<string, unknown> = {}) {
  return new Prisma.PrismaClientKnownRequestError('erro de teste', {
    code,
    clientVersion: 'test',
    meta,
  });
}

describe('toHttpException', () => {
  it.each([
    ['P2025', {}, 'PATCH', 404],
    [
      'P2025',
      { operation: 'a nested connect', model: 'Research' },
      'POST',
      400,
    ],
    ['P2002', {}, 'PATCH', 409],
    ['P2014', {}, 'POST', 409],
    ['P2003', {}, 'DELETE', 409],
    ['P2003', {}, 'PATCH', 400],
    ['P9999', {}, 'GET', 500],
  ])('%s %j em %s → %i', (code, meta, method, status) => {
    expect(toHttpException(prismaError(code, meta), method).getStatus()).toBe(
      status,
    );
  });
});

const prismaMock = {
  member: { update: vi.fn(), delete: vi.fn() },
  coordinator: { findUnique: vi.fn(), findFirst: vi.fn() },
  project: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn() },
  memberProject: { findMany: vi.fn() },
  news: { findUnique: vi.fn() },
};

describe('Rotas e erros pelo HTTP', () => {
  let app: NestExpressApplication;
  let token: string;
  const http = () => app.getHttpServer() as App;

  beforeAll(async () => {
    Object.assign(process.env, {
      JWT_SECRET: 'segredo-de-teste-com-pelo-menos-32-caracteres',
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD_HASH: await hashPassword('senha'),
    });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    setupApp(app);
    await app.init();

    const res = await request(http())
      .post('/auth/login')
      .send({ username: 'admin', password: 'senha' });
    token = (res.body as { accessToken: string }).accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /coordinators/name chega à busca, e não ao /:id', async () => {
    prismaMock.coordinator.findFirst.mockResolvedValue({ id: 1 });

    const res = await request(http()).get('/coordinators/name?name=ana');

    expect(res.status).toBe(200);
    expect(prismaMock.coordinator.findFirst).toHaveBeenCalledTimes(1);
  });

  it('GET /projects/title e /projects/member chegam às buscas', async () => {
    prismaMock.project.findMany.mockResolvedValue([]);
    prismaMock.memberProject.findMany.mockResolvedValue([]);

    expect((await request(http()).get('/projects/title?title=X')).status).toBe(
      200,
    );
    expect(
      (await request(http()).get('/projects/member?name=Ana')).status,
    ).toBe(200);
    expect(prismaMock.project.findMany).toHaveBeenCalledTimes(1);
    expect(prismaMock.memberProject.findMany).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['/news/999', prismaMock.news.findUnique],
    ['/projects/999', prismaMock.project.findUnique],
    ['/coordinators/999', prismaMock.coordinator.findUnique],
  ])('GET %s inexistente → 404', async (path, mock) => {
    mock.mockResolvedValue(null);

    const res = await request(http()).get(path);

    expect(res.status).toBe(404);
  });

  it('PATCH de ID inexistente → 404', async () => {
    prismaMock.member.update.mockRejectedValue(prismaError('P2025'));

    const res = await request(http())
      .patch('/members/999')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'X' });

    expect(res.status).toBe(404);
  });

  it('DELETE de registro com vínculos → 409', async () => {
    prismaMock.member.delete.mockRejectedValue(prismaError('P2003'));

    const res = await request(http())
      .delete('/members/1')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(409);
  });

  it('POST com ID relacionado inexistente → 400', async () => {
    prismaMock.project.create.mockRejectedValue(
      prismaError('P2025', {
        operation: 'a nested connect',
        model: 'Research',
      }),
    );

    const res = await request(http())
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'T', description: 'D', year: 2025, researchId: 999 });

    expect(res.status).toBe(400);
  });
});
