import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../app.module';
import { setupApp } from '../app.setup';
import { PrismaService } from '../prisma/prisma.service';
import { BEARER_AUTH } from '../common/swagger';

type Operation = { security?: Record<string, string[]>[] };
type OpenApiDocument = { paths: Record<string, Record<string, Operation>> };

describe('Documentação Swagger', () => {
  let app: NestExpressApplication;
  let document: OpenApiDocument;

  beforeAll(async () => {
    Object.assign(process.env, {
      JWT_SECRET: 'segredo-de-teste-com-pelo-menos-32-caracteres',
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD_HASH: 'scrypt$c2FsdA==$aGFzaA==',
    });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    setupApp(app);
    await app.init();

    const res = await request(app.getHttpServer()).get('/docs-json');
    document = res.body as OpenApiDocument;
  });

  afterAll(async () => {
    await app.close();
  });

  it('serve a interface em /docs', async () => {
    const res = await request(app.getHttpServer()).get('/docs');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
  });

  it('documenta todos os endpoints', () => {
    const routes = Object.entries(document.paths).flatMap(([path, ops]) =>
      Object.keys(ops).map((method) => `${method.toUpperCase()} ${path}`),
    );

    expect(routes).toHaveLength(33);
    expect(routes).toEqual(
      expect.arrayContaining([
        'POST /auth/login',
        'GET /members/{id}/researches',
        'PUT /researches/{id}',
        'DELETE /projects/{id}/delete',
        'GET /news/{id}',
      ]),
    );
  });

  it('exige bearer só nas escritas, exceto o login', () => {
    for (const [path, ops] of Object.entries(document.paths)) {
      for (const [method, op] of Object.entries(ops)) {
        const protectedRoute = method !== 'get' && path !== '/auth/login';

        expect(op.security ?? [], `${method} ${path}`).toEqual(
          protectedRoute ? [{ [BEARER_AUTH]: [] }] : [],
        );
      }
    }
  });
});
