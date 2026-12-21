# Referência — iara-git-flow

Convenções extraídas do histórico real da iara_api (`git log --all`, `git tag -n`). Em caso de dúvida, o histórico vence este arquivo.

## Sumário

1. [Tipos de mudança](#1-tipos-de-mudança)
2. [Branches](#2-branches)
3. [Mensagens de commit](#3-mensagens-de-commit)
4. [Agrupamento em commits](#4-agrupamento-em-commits)
5. [Versão e tags](#5-versão-e-tags)
6. [Arquivos que nunca entram](#6-arquivos-que-nunca-entram)
7. [Exemplos completos](#7-exemplos-completos)

---

## 1. Tipos de mudança

| Tipo | Quando usar | Exemplo do histórico |
| --- | --- | --- |
| `feat` | Comportamento novo visível na API, no painel ou nas ferramentas do projeto | `feat: add Swagger/OpenAPI documentation for all endpoints` |
| `fix` | Corrige comportamento errado | `fix: sync migration with schema and map Prisma errors to 4xx` |
| `refactor` | Muda o código sem mudar o comportamento | `refactor: remove default app files` |
| `chore` | Build, dependências, scripts, infraestrutura, versão | `chore: migrate test scripts from jest to vitest` |
| `docs` | Só documentação (README, comentários) | `docs: update README.md` |
| `test` | Só testes | — |

Escopo opcional entre parênteses quando a mudança fica num único recurso: `fix(news): ...`, `feat(members): ...`. Use os nomes das pastas de `src/` (`members`, `coordinators`, `researches`, `projects`, `news`, `auth`) ou `admin`, `prisma`, `docker`.

Mudança que quebra contrato da API (remove campo, muda rota, muda status de resposta): use `!` após o tipo (`feat!: ...`) e explique no corpo o que quebra e como migrar.

## 2. Branches

- Formato: `<tipo>/<slug-em-kebab-case>`, com o tipo da mudança principal. Slug curto, em inglês, descrevendo o objetivo.
- Do histórico: `feat/cors`, `feat/swagger`, `feat/auth-and-validation`, `feat/member-researches`, `feat/drop-member-role`, `fix/endpoints`, `fix/check-endpoints`, `fix/prisma-imports`.
- Sempre a partir da `main` atualizada localmente. Não faça `git pull` sozinho: se a `main` local parecer atrás do remoto (`git status -sb` mostra `behind`), avise.
- Uma branch por objetivo. Se as mudanças pendentes tiverem objetivos independentes (ex.: setup Docker e correção de bug), proponha duas branches e pergunte; na dúvida, uma branch com commits separados.

## 3. Mensagens de commit

```
<tipo>[(escopo)][!]: <resumo no imperativo, em inglês, minúsculo, sem ponto final, ≤ 72 caracteres>

<parágrafo opcional explicando o porquê, quando não é óbvio>

- <item: o que mudou, um por linha, verbo no imperativo>
- <item>
- Bump version to x.y.z          (quando houver bump)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

- Resumo e itens em **inglês**; termos do domínio podem ficar em português quando são valores reais (`Graduação`, `Mestrado`).
- O corpo cita efeitos que quem revisa precisa saber: migration que apaga dados, rota que mudou de status, variável de ambiente nova.
- Use heredoc para não quebrar a formatação:

```bash
git commit -F - <<'EOF'
fix(news): accept date-only publishedAt

- Convert publishedAt with new Date() in create and update
- Cover date-only input in service tests

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
```

## 4. Agrupamento em commits

Pergunta-guia: "este commit poderia ser revertido sozinho sem quebrar o resto?"

- Migration + schema + client gerado + código que usa o campo novo → **um** commit (separados, o build quebra no meio).
- Testes do código novo vão no mesmo commit do código.
- README que documenta a mudança vai junto com ela; README reescrito por conta própria é `docs:` separado.
- `package-lock.json` vai sempre junto com o `package.json` que o alterou.
- `src/generated/prisma/` é versionado: entra no commit que mudou o `schema.prisma`.

## 5. Versão e tags

Projeto ainda em `0.x`, então quebra de contrato não sobe o major.

| Maior tipo entre os commits desde a última tag | Bump | Exemplo a partir de `v0.6` |
| --- | --- | --- |
| `feat` ou `feat!` | minor | `0.7.0`, tag `v0.7` |
| `fix`, `refactor`, `perf`, `chore` que muda build ou runtime | patch | `0.6.1`, tag `v0.6.1` |
| Só `docs`, `test`, `style`, ou `chore` sem efeito no runtime | nenhum | sem tag |

- **Nome da tag:** `vX.Y` quando o patch é 0 (`v0.3`, `v0.5`, `v0.6`); `vX.Y.Z` caso contrário (`v0.4.1`, `v0.2.2`). O `package.json` sempre tem os três números (`0.7.0`).
- **Fonte da versão atual:** a maior entre a última tag (`git describe --tags --abbrev=0`, ou `git tag -l 'v*' --sort=-v:refname | head -1`) e o `version` do `package.json`. Elas podem divergir (já houve `package.json` em `0.5.1` sem tag `v0.5.1`); use a maior e siga a partir dela.
- **Bump:** `npm version 0.7.0 --no-git-tag-version` (atualiza `package.json` e `package-lock.json` sem commitar nem criar tag).
- **Tag anotada**, mensagem em **português** descrevendo a entrega para quem lê a lista de versões, sem repetir o número:

```bash
git tag -a v0.6 -m "Vínculo de membros com linhas de pesquisa e seletor com rolagem no painel"
```

  Do histórico: `v0.4` "Autenticação, validação e painel administrativo"; `v0.5` "Documentação Swagger/OpenAPI".
- A tag fica no **último commit da branch** (é o que foi testado), não no merge.
- Antes de criar: `git tag -l <nome>` para garantir que não existe. Existindo, não use `-f`: pergunte.

## 6. Arquivos que nunca entram

| Padrão | Motivo |
| --- | --- |
| `.env`, `.env.save`, `.env.*.local`, qualquer `.env.*` exceto `.env.example` | Segredos: `JWT_SECRET`, `ADMIN_PASSWORD_HASH`, `DATABASE_URL` |
| `/*.csv` | Respostas do formulário de cadastro com RA e CPF |
| `dist/`, `coverage/`, `.temp/`, `node_modules/` | Gerados |

Ao ver um desses como não rastreado e fora do `.gitignore`, recomende a linha a acrescentar (ex.: `.env.save` ou `.env.*` + `!.env.example`) e inclua essa alteração do `.gitignore` num commit `chore:` se quem pediu concordar.

Para `.env.example`, abra o arquivo e confirme que só tem valores de exemplo antes de adicionar.

## 7. Exemplos completos

**Uma correção pequena, a partir da `main` em `v0.6`:**

```bash
git switch -c fix/news-date-only
git add src/news/news.service.ts src/news/__test__/news.service.spec.ts
git commit -F - <<'EOF'
fix(news): accept date-only publishedAt
...
EOF
npm version 0.6.1 --no-git-tag-version
npm test && npm run build
git add package.json package-lock.json
git commit -F - <<'EOF'
chore: bump version to 0.6.1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
EOF
git tag -a v0.6.1 -m "Correção da data de publicação das notícias"
```

**Mudanças misturadas (setup Docker + seed + README):**

1. `chore(docker): add docker-compose and db scripts`: `docker-compose.yml`, `package.json`/`package-lock.json` (scripts `db:*`), `.env.example`.
2. `feat(prisma): seed laboratory members`: `prisma/seed.ts` (+ dependência `tsx`, se ela entrou nesse diff).
3. `docs: document local setup with Docker`: trecho do README sobre o atalho com Docker.

Maior tipo = `feat` → minor → tag `v0.(Y+1)` no último commit, com o bump de versão incluído.
