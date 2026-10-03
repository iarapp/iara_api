import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../app.module';
import { parseList, setupApp } from '../app.setup';
import { LOGIN_MAX_ATTEMPTS } from '../auth/auth.module';
import { PrismaService } from '../prisma/prisma.service';
import { hashPassword } from '../auth/password';

const ENV = {
  JWT_SECRET: 'segredo-de-teste-com-pelo-menos-32-caracteres',
  ADMIN_USERNAME: 'admin',
  CORS_ORIGINS: 'null, http://localhost:5500',
};

const prismaMock = {
  news: {
    findMany: vi.fn().mockResolvedValue([]),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  member: {
    create: vi.fn(),
    delete: vi.fn(),
  },
  project: {
    create: vi.fn(),
  },
};

async function createApp() {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue(prismaMock)
    .compile();

  const app = moduleRef.createNestApplication<NestExpressApplication>();
  setupApp(app);
  await app.init();

  return app;
}

const http = (app: NestExpressApplication) => app.getHttpServer() as App;

const validNews = {
  title: 'Título',
  summary: 'Resumo',
  category: 'Evento',
  publishedAt: '2026-09-28T12:00:00.000Z',
};

describe('Segurança da API', () => {
  let app: NestExpressApplication;
  let token: string;

  beforeAll(async () => {
    Object.assign(process.env, ENV, {
      ADMIN_PASSWORD_HASH: await hashPassword('senha-correta-123'),
    });
    app = await createApp();

    const res = await request(http(app))
      .post('/auth/login')
      .send({ username: 'admin', password: 'senha-correta-123' });

    token = (res.body as { accessToken: string }).accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('autenticação das rotas de escrita', () => {
    it('should keep GET routes public', async () => {
      await request(http(app)).get('/news').expect(200);
    });

    it('should reject writes without a token', async () => {
      await request(http(app)).post('/news').send(validNews).expect(401);
      await request(http(app)).patch('/news/1').send({ title: 'x' }).expect(401);
      await request(http(app)).delete('/members/1').expect(401);

      expect(prismaMock.news.create).not.toHaveBeenCalled();
      expect(prismaMock.news.update).not.toHaveBeenCalled();
      expect(prismaMock.member.delete).not.toHaveBeenCalled();
    });

    it('should reject an invalid token', async () => {
      await request(http(app))
        .post('/news')
        .set('Authorization', 'Bearer token-falso')
        .send(validNews)
        .expect(401);
    });

    it('should reject wrong credentials on login', async () => {
      await request(http(app))
        .post('/auth/login')
        .send({ username: 'admin', password: 'senha-errada' })
        .expect(401);
    });

    it('should accept writes with a valid token', async () => {
      prismaMock.news.create.mockResolvedValue({ id: 1, ...validNews });

      expect(token).toEqual(expect.any(String));

      await request(http(app))
        .post('/news')
        .set('Authorization', `Bearer ${token}`)
        .send(validNews)
        .expect(201);
    });
  });

  describe('validação global', () => {
    const auth = () => ({ Authorization: `Bearer ${token}` });

    it('should reject fields that are not in the DTO', async () => {
      const res = await request(http(app))
        .post('/news')
        .set(auth())
        .send({ ...validNews, id: 999 })
        .expect(400);

      expect((res.body as { message: string[] }).message).toContain('property id should not exist');
      expect(prismaMock.news.create).not.toHaveBeenCalled();
    });

    it('should reject nested relation writes in the body', async () => {
      await request(http(app))
        .post('/members')
        .set(auth())
        .send({ name: 'Ana', projects: { create: { title: 'x' } } })
        .expect(400);

      expect(prismaMock.member.create).not.toHaveBeenCalled();
    });

    it('should reject invalid values', async () => {
      await request(http(app))
        .post('/members')
        .set(auth())
        .send({ name: 'Ana', lattes: 'javascript:alert(1)' })
        .expect(400);

      await request(http(app))
        .post('/news')
        .set(auth())
        .send({ ...validNews, publishedAt: 'ontem' })
        .expect(400);

      await request(http(app))
        .post('/projects')
        .set(auth())
        .send({ title: 'x', description: 'y', year: 2025 })
        .expect(400);
    });

    it('should pass only DTO fields to Prisma', async () => {
      prismaMock.member.create.mockResolvedValue({ id: 1 });

      await request(http(app))
        .post('/members')
        .set(auth())
        .send({ name: 'Ana', academicLevel: 'Mestrado', lattes: 'http://lattes.cnpq.br/1' })
        .expect(201);

      expect(prismaMock.member.create).toHaveBeenCalledWith({
        data: {
          name: 'Ana',
          academicLevel: 'Mestrado',
          entryYear: undefined,
          role: undefined,
          linkedin: undefined,
          lattes: 'http://lattes.cnpq.br/1',
        },
      });
    });
  });

  describe('CORS', () => {
    it('should allow the configured origins', async () => {
      for (const origin of ['null', 'http://localhost:5500']) {
        const res = await request(http(app))
          .options('/news')
          .set('Origin', origin)
          .set('Access-Control-Request-Method', 'POST')
          .set('Access-Control-Request-Headers', 'authorization,content-type')
          .expect(204);

        expect(res.headers['access-control-allow-origin']).toBe(origin);
        expect(res.headers['access-control-allow-headers']).toContain('authorization');
      }
    });

    it('should not allow other origins', async () => {
      const res = await request(http(app))
        .get('/news')
        .set('Origin', 'https://site-malicioso.example');

      expect(res.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('should parse the origin list from the environment', () => {
      expect(parseList(' null, http://a.com ,,http://b.com ')).toEqual(['null', 'http://a.com', 'http://b.com']);
      expect(parseList(undefined)).toEqual([]);
    });
  });

  describe('painel administrativo', () => {
    it('should serve the panel with security headers', async () => {
      const res = await request(http(app)).get('/admin/').expect(200);

      expect(res.text).toContain('Painel administrativo');
      expect(res.headers['content-security-policy']).toContain("default-src 'self'");
      expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    });

    it('should serve the panel assets', async () => {
      await request(http(app)).get('/admin/admin.js').expect(200).expect('Content-Type', /javascript/);
      await request(http(app)).get('/admin/admin.css').expect(200).expect('Content-Type', /css/);
    });
  });

  describe('limite de tentativas de login', () => {
    it('should block login after too many attempts', async () => {
      const fresh = await createApp();

      try {
        for (let i = 0; i < LOGIN_MAX_ATTEMPTS; i++) {
          await request(http(fresh))
            .post('/auth/login')
            .send({ username: 'admin', password: 'errada' })
            .expect(401);
        }

        await request(http(fresh))
          .post('/auth/login')
          .send({ username: 'admin', password: 'senha-correta-123' })
          .expect(429);

        await request(http(fresh)).get('/news').expect(200);
      } finally {
        await fresh.close();
      }
    });
  });

  describe('inicialização', () => {
    it('should refuse to start without JWT_SECRET', async () => {
      const secret = process.env.JWT_SECRET;
      delete process.env.JWT_SECRET;

      try {
        await expect(createApp()).rejects.toThrow('JWT_SECRET');
      } finally {
        process.env.JWT_SECRET = secret;
      }
    });

    it('should refuse to start with a short JWT_SECRET', async () => {
      const secret = process.env.JWT_SECRET;
      process.env.JWT_SECRET = 'curto';

      try {
        await expect(createApp()).rejects.toThrow('pelo menos 32 caracteres');
      } finally {
        process.env.JWT_SECRET = secret;
      }
    });
  });
});
