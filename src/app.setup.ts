import { join } from 'node:path';

import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { Response } from 'express';

import { setupSwagger } from './swagger';

export const ADMIN_DIR = join(__dirname, '..', 'admin');

const ADMIN_CSP = [
  "default-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export function parseList(value?: string): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseTrustProxy(value?: string): boolean | number | string | undefined {
  if (!value) return undefined;
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^\d+$/.test(value)) return Number(value);
  return value;
}

export function setupApp(app: NestExpressApplication) {
  const config = app.get(ConfigService);

  const trustProxy = parseTrustProxy(config.get<string>('TRUST_PROXY'));
  if (trustProxy !== undefined) {
    app.set('trust proxy', trustProxy);
  }

  const origins = parseList(config.get<string>('CORS_ORIGINS'));
  app.enableCors({ origin: origins.length ? origins : false });

  app.useStaticAssets(ADMIN_DIR, {
    prefix: '/admin',
    setHeaders: (res: Response) => {
      res.setHeader('Content-Security-Policy', ADMIN_CSP);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'no-referrer');
    },
  });

  setupSwagger(app);

  return app;
}
