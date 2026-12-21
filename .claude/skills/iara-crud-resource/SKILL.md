---
name: iara-crud-resource
description: Cria um recurso CRUD novo na iara_api (NestJS + Prisma 7) de ponta a ponta — model no schema.prisma, migration, module/controller/service, DTOs com class-validator, entity do Swagger, testes Vitest e registro no AppModule — seguindo as convenções do projeto. Use quando pedirem uma nova entidade, tabela, endpoint ou "CRUD de X" na API do IARA (ex.: eventos, publicações, parceiros, editais). Não use para alterar um recurso que já existe nem para mexer só no painel admin.
allowed-tools: Read, Glob, Grep, Edit, Write, Bash(npx prisma validate:*), Bash(npx prisma format:*), Bash(npx prisma generate:*), Bash(npx prisma migrate dev --create-only:*), Bash(npx vitest run:*), Bash(npm test), Bash(npm run lint), Bash(npm run build)
---

# Novo recurso CRUD na iara_api

Gera um recurso que fica indistinguível dos existentes (`news` é o modelo mais simples; `projects` é o modelo com relações). Os templates de cada arquivo e os detalhes de cada passo estão em [reference.md](reference.md): leia a seção do passo antes de executá-lo.

## Antes de começar

Confirme com quem pediu, se não estiver claro no pedido:
1. Nome do recurso no singular e no plural (ex.: `Event` / `events`).
2. Campos, tipos e quais são opcionais.
3. Relações com modelos existentes (`Member`, `Research`, `Project`...) e se são 1:N ou N:N.

## Passos

1. **Schema** — adicione o `model` em `prisma/schema.prisma` no bloco comentado `// ====` como os outros; rode `npx prisma format` e `npx prisma validate`, ambos com `--config prisma7.config.ts`.
2. **Migration** — `npx prisma migrate dev --create-only --name add_<recurso> --config prisma7.config.ts`. Só cria o SQL; **não aplique** sem pedir. Se não houver banco disponível, avise e siga.
3. **Client** — `npx prisma generate --config prisma7.config.ts` (o client em `src/generated/prisma/` é versionado).
4. **Código** em `src/<plural>/`: `dto/create-*.dto.ts`, `dto/update-*.dto.ts`, `entities/*.entity.ts`, `*.service.ts`, `*.controller.ts`, `*.module.ts`.
5. **Registro** — importe o módulo em `src/app.module.ts`.
6. **Testes** — `__test__/<plural>.service.spec.ts` e `__test__/<plural>.controller.spec.ts`; some as rotas novas na contagem de `src/__test__/swagger.spec.ts`.
7. **Docs** — seção do recurso em "Referência dos endpoints" e linha na árvore de "Estrutura do repositório" do README.md.
8. **Verificação** — `npx vitest run src/<plural>`, depois `npm test`, `npm run lint` e `npm run build`. Só declare pronto com tudo verde.

## Regras que não podem ser quebradas

- Toda escrita leva `@ApiWrite()`; nada de `@Public()` sem pedido explícito.
- `findOne` no controller sempre com `orNotFound(...)`.
- Nenhum `try/catch` de erro do Prisma no service: o `PrismaExceptionFilter` cuida disso.
- URL é `@IsUrl(HTTP_URL)`; datas chegam como `@IsDateString()` e viram `new Date(...)` no service.
- Ao final, liste os arquivos criados/alterados e o resultado dos comandos de verificação.
