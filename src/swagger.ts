import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { BEARER_AUTH } from './common/swagger';

export const SWAGGER_PATH = 'docs';

function packageVersion(): string {
  const pkg = readFileSync(join(__dirname, '..', 'package.json'), 'utf8');

  return (JSON.parse(pkg) as { version: string }).version;
}

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('IARA⁺⁺ API')
    .setDescription(
      'API REST do grupo IARA⁺⁺: membros, coordenação, linhas de pesquisa, projetos e notícias.\n\n' +
        '- **Leitura é pública:** qualquer `GET` funciona sem autenticação.\n' +
        '- **Escrita é restrita:** `POST`, `PUT`, `PATCH` e `DELETE` exigem `Authorization: Bearer <token>`. ' +
        'Obtenha o token em `POST /auth/login` e use o botão **Authorize**.\n' +
        '- **Erros:** ID inexistente responde `404`, ID relacionado inexistente `400` ' +
        'e unicidade ou exclusão de registro com vínculos `409`.',
    )
    .setVersion(packageVersion())
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      BEARER_AUTH,
    )
    .addTag('auth', 'Login do administrador')
    .addTag('members', 'Membros do grupo')
    .addTag('coordinators', 'Coordenação (vínculo 0..1 com um membro)')
    .addTag('researches', 'Linhas de pesquisa')
    .addTag('projects', 'Projetos (cada um pertence a uma pesquisa)')
    .addTag('news', 'Notícias')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup(SWAGGER_PATH, app, document, {
    jsonDocumentUrl: `${SWAGGER_PATH}-json`,
    customSiteTitle: 'IARA⁺⁺ API · Docs',
  });

  return document;
}
