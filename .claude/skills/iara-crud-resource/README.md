# iara-crud-resource

Skill do Claude Code que cria um recurso CRUD novo na iara_api de ponta a ponta: model e migration no Prisma, module/controller/service NestJS, DTOs validados, documentação Swagger, testes Vitest e atualização do README. Ela dispara sozinha quando você pede algo como "cria um CRUD de eventos na API" e também pode ser chamada pelo nome com `/iara-crud-resource`.

**Como usar em outro projeto:** copie esta pasta para o `.claude/skills/` do seu projeto e reinicie o Claude Code. Ela assume NestJS + Prisma 7 com as mesmas convenções (`src/common/swagger.ts`, `orNotFound`, `HTTP_URL`, `prisma7.config.ts`), então ajuste o `reference.md` ao seu código se ele for diferente.

## Arquivos

- `SKILL.md`: quando disparar, os passos e as regras. É o que o Claude lê primeiro.
- `reference.md`: templates de cada arquivo, mapeamento de tipos e armadilhas. O Claude só lê quando vai executar a tarefa (progressive disclosure).
