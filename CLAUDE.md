# CLAUDE.md — iara_api

API REST do laboratório IARA⁺⁺ (membros, coordenação, linhas de pesquisa, projetos e notícias). NestJS 11 + Prisma 7 (PostgreSQL, adapter `pg`) + class-validator + Swagger, testes em Vitest. O README.md é a documentação completa; aqui fica só o que um agente precisa para não errar.

## Comandos

- `npm test` — testes unitários e de integração (Prisma mockado, sem banco).
- `npx vitest run src/<pasta>` — testes de uma pasta só.
- `npm run lint` · `npm run build`
- `npm run db:setup` — sobe o Postgres no Docker, aplica migrations e roda o seed.
- **Todo comando do Prisma CLI precisa de `--config prisma7.config.ts`** (o nome do config não é o padrão). Ex.: `npx prisma generate --config prisma7.config.ts`.

## Arquitetura

Cada recurso fica em `src/<recurso>/`: `*.module.ts` → `*.controller.ts` → `*.service.ts` (único lugar que fala com o Prisma) → `dto/` (entrada validada) → `entities/` (schema de resposta no Swagger) → `__test__/` (controller e service, Prisma mockado com `vi.fn()`).

- O Prisma Client é gerado em `src/generated/prisma/` e **é versionado**. Rode `prisma generate` sempre que mudar o `schema.prisma` e commite o resultado. Não edite esses arquivos à mão.
- `ValidationPipe` global com `whitelist` + `forbidNonWhitelisted`: campo fora do DTO dá 400.
- `WriteGuard` global: `GET` é público; `POST/PUT/PATCH/DELETE` exigem Bearer JWT. Rota de escrita pública só com `@Public()`.
- `PrismaExceptionFilter` traduz P2025 → 404/400, P2002/P2014 → 409, P2003 → 409 no DELETE e 400 no resto. Não trate esses erros no service.
- Rota com `:id` que pode não achar o registro: `orNotFound(await this.service.findOne(id))` (`src/common/not-found.ts`).

## Convenções

- Textos para o usuário (summary do Swagger, mensagens de erro) em **português**; nomes de código e testes (`it('should ...')`) em inglês.
- URLs nos DTOs: `@IsUrl(HTTP_URL)` de `src/common/validation.ts` — nunca `@IsUrl()` puro.
- DTO de update: `PartialType` importado de **`@nestjs/swagger`**, não de `@nestjs/mapped-types`.
- Rotas de escrita levam `@ApiWrite()`; rotas com `:id` levam `@ApiIdParam()` e `@ApiNotFound()` (`src/common/swagger.ts`).
- Relações N:N são passadas como lista de IDs (`membersId`, `researchesId`); no PATCH, ausente mantém e presente substitui a lista inteira.
- Ao criar ou remover rotas, atualize a contagem em `src/__test__/swagger.spec.ts`.

## Não faça

- Não versione `.env`, `.env.save` nem os `*.csv` da raiz (respostas de formulário com RA e CPF).
- Não rode `prisma migrate reset`, `db push` ou `npm run db:reset` sem pedir: eles apagam o banco.
- Não mexa nas skills do Prisma em `.agents/`, `.claude/skills/prisma-*` e `.windsurf/`: são instaladas via `skills-lock.json`.

## Skills do projeto

- `iara-crud-resource` (`.claude/skills/iara-crud-resource/`): cria um recurso CRUD novo de ponta a ponta seguindo as convenções acima.
- `iara-git-flow` (`.claude/skills/iara-git-flow/`): organiza as mudanças pendentes em branch, commits e tag de versão no padrão do repositório. Nunca faz push.
