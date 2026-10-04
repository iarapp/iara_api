import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module';
import { setupApp } from './app.setup';
import { SWAGGER_PATH } from './swagger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  setupApp(app);

  const port = process.env.PORT ?? 3000;

  await app.listen(port);

  console.log(`🚀 API rodando em http://localhost:${port}`);
  console.log(`🔐 Painel administrativo em http://localhost:${port}/admin/`);
  console.log(`📚 Documentação (Swagger) em http://localhost:${port}/${SWAGGER_PATH}`);
}

bootstrap();
