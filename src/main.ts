import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = process.env.PORT ?? 3000;

  app.enableCors({
    origin: [
      `http://localhost:${port}`,
      'null'
    ]
  });

  await app.listen(port);

  console.log(`🚀 API rodando em http://localhost:${port}`);
}

bootstrap();