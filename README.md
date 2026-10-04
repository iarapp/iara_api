# IARA⁺⁺ API

API REST que alimenta o site do grupo **IARA⁺⁺**: membros, coordenação, linhas de pesquisa, projetos e notícias. Junto com a API vem um **painel administrativo** (HTML/JS puro) servido em `/admin/`, de onde o conteúdo é cadastrado e editado.

- **Leitura é pública.** Qualquer `GET` funciona sem autenticação, assim o front-end consome a API direto.
- **Escrita é restrita.** `POST`, `PUT`, `PATCH` e `DELETE` pedem um token JWT, obtido com o login do único administrador configurado por variável de ambiente.
- **Documentação interativa.** A especificação OpenAPI (Swagger) de todos os endpoints fica em `/docs` (JSON em `/docs-json`).

---

## Sumário

1. [Stack](#stack)
2. [Estrutura do repositório](#estrutura-do-repositório)
3. [Como rodar localmente](#como-rodar-localmente)
4. [Variáveis de ambiente](#variáveis-de-ambiente)
5. [Banco de dados e Prisma](#banco-de-dados-e-prisma)
6. [Autenticação e segurança](#autenticação-e-segurança)
7. [Validação de entrada](#validação-de-entrada)
8. [Documentação da API (Swagger)](#documentação-da-api-swagger)
9. [Referência dos endpoints](#referência-dos-endpoints)
10. [Painel administrativo](#painel-administrativo)
11. [Testes](#testes)
12. [Scripts npm](#scripts-npm)
13. [Deploy](#deploy)
14. [Problemas conhecidos e armadilhas](#problemas-conhecidos-e-armadilhas)
15. [Licença](#licença)

---

## Stack

| Camada            | Tecnologia                                                                 |
| ----------------- | -------------------------------------------------------------------------- |
| Runtime           | Node.js + TypeScript 5 (target ES2023, `module: nodenext`)                 |
| Framework HTTP    | NestJS 11 sobre Express (`@nestjs/platform-express`)                       |
| ORM               | Prisma 7, gerador `prisma-client` (saída em `src/generated/prisma`, CJS)   |
| Driver do banco   | `@prisma/adapter-pg` + `pg` (driver adapter obrigatório no Prisma 7)       |
| Banco             | PostgreSQL                                                                 |
| Autenticação      | `@nestjs/jwt` (HS256) + senha com hash `scrypt` (`node:crypto`)            |
| Rate limiting     | `@nestjs/throttler` (apenas no login)                                      |
| Validação         | `class-validator` + `class-transformer` via `ValidationPipe` global        |
| Documentação      | `@nestjs/swagger` (OpenAPI 3) com Swagger UI em `/docs`                    |
| Configuração      | `@nestjs/config` (lê o `.env`)                                             |
| Testes            | Vitest 4 + `@nestjs/testing` + Supertest                                   |
| Lint/format       | ESLint 9 (flat config, `typescript-eslint` type-checked) + Prettier        |

---

## Estrutura do repositório

```
.
├── admin/                    # Painel administrativo estático (servido em /admin/)
│   ├── index.html
│   ├── admin.js              # SPA em JS puro: login, listagem, formulários
│   ├── admin.css
│   └── favicon.svg
├── prisma/
│   ├── schema.prisma         # Modelos do banco
│   └── migrations/           # Migrations SQL (veja "Problemas conhecidos")
├── prisma7.config.ts         # Configuração do Prisma CLI (schema, migrations, DATABASE_URL)
├── scripts/
│   └── hash-password.ts      # Gera o ADMIN_PASSWORD_HASH
├── src/
│   ├── main.ts               # Bootstrap: cria o app, chama setupApp, escuta na PORT
│   ├── app.setup.ts          # trust proxy, CORS, arquivos estáticos do painel e Swagger
│   ├── swagger.ts            # DocumentBuilder e montagem do Swagger UI em /docs
│   ├── app.module.ts         # Módulo raiz + ValidationPipe global
│   ├── common/validation.ts  # Opções compartilhadas de @IsUrl (só http/https)
│   ├── common/swagger.ts     # Decorators compartilhados do Swagger (ApiWrite, ApiIdParam...)
│   ├── auth/                 # Login, guard global de escrita, hash de senha
│   ├── prisma/               # PrismaService (PrismaClient + adapter pg)
│   ├── members/              # CRUD de membros
│   ├── coordinators/         # CRUD de coordenadores
│   ├── researches/           # CRUD de linhas de pesquisa
│   ├── projects/             # CRUD de projetos
│   ├── news/                 # CRUD de notícias
│   ├── generated/prisma/     # Prisma Client gerado (versionado no git)
│   └── __test__/security.spec.ts  # Testes de integração de segurança
├── test/                     # Teste e2e herdado do template (desatualizado)
├── vitest.config.ts
├── nest-cli.json
├── tsconfig.json / tsconfig.build.json
└── .agents/ .claude/ .windsurf/ skills-lock.json   # Skills do Prisma para agentes de IA
```

Cada recurso segue o padrão Nest: `*.module.ts` → `*.controller.ts` (rotas) → `*.service.ts` (acesso ao Prisma) → `dto/` (validação e schema de entrada) → `entities/` (schema de resposta no Swagger), com testes em `__test__/`.

O `tsconfig.build.json` tira dos builds de produção os arquivos `*spec.ts` e as pastas `__test__`.

---

## Como rodar localmente

### Pré-requisitos

- Node.js 20 ou mais recente (o projeto usa `@types/node` 24)
- Um PostgreSQL acessível (local, Docker ou gerenciado)

### Passo a passo

```bash
# 1. Dependências
npm install

# 2. Gere o hash da senha do admin (mínimo de 12 caracteres)
npm run hash-password
#   digite a senha e pressione Ctrl+D; também aceita pipe:
#   printf '%s' 'minha-senha-longa' | npm run --silent hash-password

# 3. Gere um segredo JWT com 32 caracteres ou mais
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"

# 4. Crie o .env (veja a próxima seção) com DATABASE_URL, ADMIN_*, JWT_* e CORS_ORIGINS

# 5. Crie as tabelas no banco
npx prisma migrate dev --config prisma7.config.ts
#   (leia "Problemas conhecidos": a migration versionada está defasada em relação ao schema)

# 6. Gere o Prisma Client (necessário sempre que o schema mudar)
npx prisma generate --config prisma7.config.ts

# 7. Suba a API em modo watch
npm run start:dev
```

Na inicialização, o console mostra:

```
🚀 API rodando em http://localhost:3000
🔐 Painel administrativo em http://localhost:3000/admin/
📚 Documentação (Swagger) em http://localhost:3000/docs
```

> **Sobre o `--config`:** o arquivo de configuração do Prisma se chama `prisma7.config.ts`, e não `prisma.config.ts`, que é o nome que o CLI procura sozinho. Por isso todo comando do Prisma CLI precisa de `--config prisma7.config.ts`. Outra saída é renomear o arquivo para `prisma.config.ts`.

---

## Variáveis de ambiente

O Nest carrega o `.env` com `ConfigModule.forRoot({ isGlobal: true })`. Quando `NODE_ENV=test`, o arquivo é **ignorado** (`ignoreEnvFile`), e os testes definem as variáveis por conta própria. O Prisma CLI lê o `.env` por outro caminho, via `import "dotenv/config"` em `prisma7.config.ts`.

| Variável              | Obrigatória | Padrão  | Descrição |
| --------------------- | ----------- | ------- | --------- |
| `DATABASE_URL`        | Sim         | —       | String de conexão do PostgreSQL. Lida pelo `PrismaService` (adapter `pg`) e pelo Prisma CLI. |
| `PORT`                | Não         | `3000`  | Porta HTTP. |
| `ADMIN_USERNAME`      | Sim         | —       | Usuário do único administrador. A API **não sobe** sem ela. |
| `ADMIN_PASSWORD_HASH` | Sim         | —       | Hash da senha no formato `scrypt$<salt-base64>$<hash-base64>`, gerado por `npm run hash-password`. A API **não sobe** sem ela. |
| `JWT_SECRET`          | Sim         | —       | Segredo de assinatura dos tokens. Precisa ter **32 caracteres ou mais**; do contrário a API recusa a inicialização. |
| `JWT_EXPIRES_IN`      | Não         | `1h`    | Validade do token (formato do `jsonwebtoken`: `15m`, `1h`, `7d`...). |
| `CORS_ORIGINS`        | Não         | vazio   | Origens liberadas no navegador, separadas por vírgula. Espaços e itens vazios são descartados. **Vazio = CORS desligado** (nenhuma origem externa passa). Use `null` para liberar páginas abertas direto do disco (`file://`). |
| `TRUST_PROXY`         | Não         | vazio   | Repassado ao `app.set('trust proxy', ...)` do Express. Aceita `true`, `false`, um número (quantidade de proxies confiáveis) ou uma string (ex.: `loopback`). Só faz sentido atrás de proxy reverso (nginx, Render, Railway...), para o limite de login enxergar o IP real do visitante. Vazio = sem proxy. |

Exemplo de `.env` para desenvolvimento:

```dotenv
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/iara?schema=public"
PORT=3000

ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=scrypt$...$...

JWT_SECRET=troque-por-um-segredo-aleatorio-com-pelo-menos-32-caracteres
JWT_EXPIRES_IN=1h

# Origens do navegador liberadas para chamar a API, separadas por vírgula.
# "null" = site aberto direto do disco (file://). Inclua o domínio de produção no deploy.
CORS_ORIGINS=null,http://localhost:5500,http://127.0.0.1:5500

# Só em produção atrás de proxy reverso
TRUST_PROXY=
```

> O `.env` está no `.gitignore`. Nunca versione o hash da senha nem o `JWT_SECRET`.

---

## Banco de dados e Prisma

### Modelo de dados

```
Member 1 ──── 0..1 Coordinator
Member N ──── N   Project    (tabela de junção MemberProject)
Member N ──── N   Research   (tabela de junção MemberResearch)
Research 1 ── N   Project    (Project.researchId obrigatório)
News                          (sem relações)
```

| Modelo           | Campos | Observações |
| ---------------- | ------ | ----------- |
| `Member`         | `id`, `name`, `academicLevel?`, `entryYear?`, `role?`, `linkedin?`, `lattes?` | Opcionais (`?`) aceitam `null`. |
| `Coordinator`    | `id`, `memberId` (único), `position`, `description` | Cada membro tem no máximo um registro de coordenador. |
| `Research`       | `id`, `title` | Linha de pesquisa. |
| `Project`        | `id`, `researchId`, `title`, `description`, `year`, `repository?`, `featured` (padrão `false`) | Todo projeto pertence a uma pesquisa. |
| `MemberProject`  | `memberId`, `projectId` (PK composta) | Membros de um projeto. |
| `MemberResearch` | `memberId`, `researchId` (PK composta) | Membros de uma pesquisa. **Nenhum endpoint escreve nesta tabela** (veja "Problemas conhecidos"). |
| `News`           | `id`, `title`, `summary`, `category`, `publishedAt` (DateTime), `image?` | |

Os IDs são inteiros autoincrementais. As chaves estrangeiras usam `ON DELETE RESTRICT`, sem cascata: um membro, projeto ou pesquisa com registros dependentes **não pode ser excluído** enquanto esses vínculos existirem.

### Prisma 7: detalhes desta configuração

- **Gerador `prisma-client`** (o novo, e não o `prisma-client-js`), com `output = "../src/generated/prisma"` e `moduleFormat = "cjs"`. O client é importado por caminho relativo (`../generated/prisma/client`), não de `@prisma/client`.
- **O client gerado é versionado** em `src/generated/prisma`. A linha `/generated/prisma` do `.gitignore` aponta para a raiz e não cobre `src/generated`. Depois de alterar o schema, rode `prisma generate` e faça commit do resultado.
- **Driver adapter:** o `PrismaService` estende `PrismaClient` e passa um `PrismaPg({ connectionString: process.env.DATABASE_URL })`. A conexão abre em `onModuleInit` e fecha em `onModuleDestroy`.
- **`datasource` sem `url`:** no Prisma 7, a URL do banco fica em `prisma7.config.ts` (para o CLI) e no adapter (em runtime), e não no `schema.prisma`.

### Comandos úteis

```bash
npx prisma generate        --config prisma7.config.ts   # gera o client
npx prisma migrate dev     --config prisma7.config.ts   # cria/aplica migrations em dev
npx prisma migrate deploy  --config prisma7.config.ts   # aplica migrations em produção
npx prisma migrate status  --config prisma7.config.ts   # compara banco e migrations
npx prisma studio          --config prisma7.config.ts   # navegador visual do banco
```

---

## Autenticação e segurança

### Fluxo de login

1. `POST /auth/login` com `{ "username": "...", "password": "..." }`.
2. O `AuthService` faz **as duas checagens sempre**, mesmo quando o usuário está errado, para que o tempo de resposta não revele qual dos dois campos falhou:
   - a senha é verificada com `scrypt` contra o `ADMIN_PASSWORD_HASH` e comparada com `timingSafeEqual`;
   - o usuário é comparado em tempo constante: os dois lados passam por SHA-256 antes do `timingSafeEqual`, o que iguala os tamanhos.
3. Deu certo: `200 { "accessToken": "<jwt>" }`, com payload `{ sub: ADMIN_USERNAME }` e validade `JWT_EXPIRES_IN`.
4. Deu errado: `401 "Usuário ou senha inválidos"`. A mensagem não diz se o erro foi no usuário ou na senha.

### Formato do hash de senha

```
scrypt$<salt de 16 bytes em base64>$<chave derivada de 64 bytes em base64>
```

Hashes em outro formato são rejeitados, e `verifyPassword` devolve `false`. O script `scripts/hash-password.ts` exige **12 caracteres ou mais**, lê a senha do stdin (remove só a quebra de linha final) e escreve o hash no stdout.

### Guard global de escrita (`WriteGuard`)

Registrado como `APP_GUARD`, vale para **todas** as rotas:

- `GET`, `HEAD` e `OPTIONS` passam sempre (leitura pública e preflight de CORS).
- Rotas marcadas com o decorator `@Public()` passam (hoje só o `POST /auth/login`).
- Qualquer outro método precisa do header `Authorization: Bearer <token>`:
  - header ausente ou fora do formato `Bearer` → `401 "Token de acesso ausente"`;
  - token inválido, com assinatura errada ou expirado → `401 "Token de acesso inválido ou expirado"`;
  - token válido → o payload vai para `request.user` e a requisição segue.

Para criar outra rota de escrita pública, use `@Public()` (de `src/auth/public.decorator.ts`) no handler ou no controller.

### Limite de tentativas de login

`ThrottlerGuard` aplicado **só** em `POST /auth/login`: **5 tentativas a cada 60 s por IP** (`LOGIN_MAX_ATTEMPTS` / `LOGIN_WINDOW_MS` em `auth.module.ts`). A sexta tentativa recebe `429 Too Many Requests`, mesmo com a senha certa. As demais rotas não têm limite. O contador fica **em memória**: zera quando o processo reinicia e não é compartilhado entre instâncias. Atrás de proxy reverso, configure `TRUST_PROXY`; sem isso, todo mundo aparece com o IP do proxy e divide o mesmo limite.

### Validações na inicialização

A API se recusa a subir quando:

- `JWT_SECRET` está ausente ou tem menos de 32 caracteres;
- `ADMIN_USERNAME` ou `ADMIN_PASSWORD_HASH` estão ausentes (`getOrThrow`).

### CORS

`app.enableCors({ origin: lista })` usa a lista de `CORS_ORIGINS`. Sem nenhuma origem configurada, o valor vira `origin: false` e nenhum navegador de outra origem recebe os headers CORS. O painel `/admin/` é servido pela própria API (mesma origem) e não depende de CORS.

### Headers do painel

Os arquivos de `/admin` saem com:

- `Content-Security-Policy: default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'` (sem script inline, sem recursos de terceiros, sem iframe);
- `X-Content-Type-Options: nosniff`;
- `Referrer-Policy: no-referrer`.

O `index.html` também tem `<meta name="robots" content="noindex, nofollow">`.

---

## Validação de entrada

O `ValidationPipe` global roda com:

| Opção                        | Efeito |
| ---------------------------- | ------ |
| `whitelist: true`            | Remove do body tudo que não estiver declarado no DTO. |
| `forbidNonWhitelisted: true` | Em vez de só remover, **rejeita** com `400` e `"property X should not exist"`. Isso barra escritas aninhadas do Prisma (`{ projects: { create: ... } }`), tentativas de forçar `id` etc. |
| `transform: true`            | Converte o body para instâncias do DTO. |

Detalhes que valem para todos os recursos:

- Os services repassam ao Prisma **só os campos do DTO**, um a um, nunca o body inteiro. As exceções são `news`, `researches` e `coordinators.update`, que passam o DTO direto (o que é seguro, porque o pipe já filtrou o body).
- **URLs** (`linkedin`, `lattes`, `repository`, `image`) precisam usar `http://` ou `https://` com protocolo explícito (`HTTP_URL` em `src/common/validation.ts`). Isso bloqueia `javascript:`, `data:` e semelhantes.
- **Campos opcionais aceitam `null`** (`@IsOptional` ignora `null` e `undefined`). É assim que se apaga um valor numa atualização.
- **Os DTOs de update** usam `PartialType` sobre o DTO de criação: todos os campos ficam opcionais, com as mesmas regras.
- O body não converte tipos implicitamente: `entryYear`, `year`, `researchId` e `memberId` têm de chegar como **números JSON**, e não como strings.
- IDs na URL passam por `ParseIntPipe`: um valor não numérico devolve `400 "Validation failed (numeric string is expected)"`.

---

## Documentação da API (Swagger)

A API publica uma especificação **OpenAPI 3** gerada pelo `@nestjs/swagger` a partir dos controllers, DTOs e entidades:

| Rota         | Conteúdo |
| ------------ | -------- |
| `/docs`      | Swagger UI: navegação por recurso, schemas e "Try it out". |
| `/docs-json` | Especificação em JSON, para importar no Postman/Insomnia ou gerar clientes. |

A documentação é montada em `setupSwagger` (`src/swagger.ts`), chamado pelo `setupApp`, e fica sempre ligada. A versão exibida vem do `package.json`.

### Testando escritas pela interface

1. Abra `POST /auth/login`, clique em **Try it out** e envie `{ "username", "password" }`.
2. Copie o `accessToken` da resposta.
3. Clique em **Authorize** (esquema `bearer`) e cole o token, sem o prefixo `Bearer`.

Rotas de escrita aparecem com cadeado; os `GET` e o login ficam abertos, espelhando o `WriteGuard`. O token fica só na memória da página e some ao recarregar.

### Como documentar um endpoint novo

- **Controller:** `@ApiTags('<recurso>')` na classe; em cada handler, `@ApiOperation({ summary })` e o tipo de resposta (`@ApiOkResponse({ type })` / `@ApiCreatedResponse({ type })`).
- **Decorators compartilhados** (`src/common/swagger.ts`):
  - `@ApiWrite()`: cadeado bearer + respostas `401` e `500` (erros do Prisma sem tratamento). Use em toda rota protegida pelo `WriteGuard`.
  - `@ApiValidationError()`: resposta `400` com o formato de erro do `ValidationPipe`.
  - `@ApiIdParam()`: parâmetro `:id` numérico.
- **DTOs de entrada:** `@ApiProperty` / `@ApiPropertyOptional` ao lado dos decorators do `class-validator`. Campos opcionais que aceitam `null` levam `nullable: true`. Nos DTOs de update, importe o `PartialType` de **`@nestjs/swagger`** (e não de `@nestjs/mapped-types`), para o schema herdar as propriedades.
- **Respostas:** classes em `src/<recurso>/entities/` descrevendo o que o Prisma devolve. Use `type` explícito em campos anuláveis (`type: String, nullable: true`) e em inteiros (`type: 'integer'`).
- Rotas novas entram na contagem de `src/__test__/swagger.spec.ts`: atualize o número esperado.

---

## Referência dos endpoints

> A referência completa e interativa está no **Swagger UI em [`/docs`](http://localhost:3000/docs)** (veja [Documentação da API](#documentação-da-api-swagger)). As tabelas abaixo resumem as rotas e os comportamentos que o Swagger não mostra bem.

Base: `http://localhost:3000`. Os bodies são JSON (`Content-Type: application/json`). 🔒 = exige `Authorization: Bearer <token>`.

### Comportamentos comuns

| Situação | Resposta |
| -------- | -------- |
| `GET /recurso/:id` com ID inexistente | `200` com **corpo vazio** (o service devolve `null`). Não há `404`. |
| `PATCH`/`PUT`/`DELETE` com ID inexistente | `500 Internal Server Error` (erro `P2025` do Prisma sem tratamento). |
| Excluir um registro com dependentes (FK `RESTRICT`) | `500` (erro `P2003` do Prisma sem tratamento). |
| Criar ou vincular com ID relacionado inexistente | `500`. |
| `memberId` repetido em `Coordinator` | `500` (violação de unicidade `P2002`). |
| Body inválido ou com campos extras | `400` com `message: string[]`. |
| Escrita sem token ou com token inválido | `401`. |
| `POST` bem-sucedido | `201` com o registro criado. |
| `PATCH`/`PUT`/`DELETE` bem-sucedido | `200` com o registro atualizado ou removido. |

Como não existe filtro de exceção para erros do Prisma, todo erro de banco chega ao cliente como `500` genérico.

### Auth

| Método | Rota          | Descrição |
| ------ | ------------- | --------- |
| POST   | `/auth/login` | Público e com limite de tentativas. Body `{ username, password }` (strings não vazias). Responde `200 { accessToken }`. |

```bash
TOKEN=$(curl -s -X POST localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"minha-senha-longa"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')
```

### Members: `/members`

| Método | Rota                      | Descrição |
| ------ | ------------------------- | --------- |
| GET    | `/members`                | Lista todos os membros (sem relações). |
| GET    | `/members/name?name=X`    | Membros cujo `name` é **exatamente** igual a `X` (com distinção de maiúsculas/minúsculas). Devolve um array. |
| GET    | `/members/:id`            | Um membro, com `researches` **achatado** num array de objetos `Research`. A tabela de junção não aparece. |
| GET    | `/members/:id/researches` | Pesquisas do membro (array de `Research`). |
| POST 🔒   | `/members`             | Cria um membro. |
| PATCH 🔒  | `/members/:id`         | Atualização parcial. |
| DELETE 🔒 | `/members/:id`         | Remove. Falha com `500` se o membro for coordenador ou estiver ligado a projetos ou pesquisas. |

Body:

```json
{
  "name": "Ana Souza",               // obrigatório, string não vazia
  "academicLevel": "Mestrado",       // opcional, string não vazia
  "entryYear": 2024,                 // opcional, inteiro
  "role": "Pesquisadora",            // opcional, string não vazia
  "linkedin": "https://linkedin.com/in/ana",  // opcional, URL http(s)
  "lattes": "http://lattes.cnpq.br/123"       // opcional, URL http(s)
}
```

> O `MembersService` também tem `findByProjectName` (busca sem distinção de maiúsculas pelo título do projeto), mas **nenhuma rota usa esse método**.

### Coordinators: `/coordinators`

| Método | Rota                        | Descrição |
| ------ | --------------------------- | --------- |
| GET    | `/coordinators`             | Lista todos (sem o `member` incluído, só o `memberId`). |
| GET    | `/coordinators/:id`         | Um coordenador. |
| GET    | `/coordinators/name?name=X` | ⚠️ **Inacessível hoje:** a rota foi declarada depois de `/:id` e cai no `ParseIntPipe` → `400`. A ideia era devolver o **primeiro** coordenador cujo membro tem nome contendo `X` (sem distinção de maiúsculas), com `member` incluído. |
| POST 🔒   | `/coordinators`          | Cria e conecta ao membro `memberId`. |
| PATCH 🔒  | `/coordinators/:id`      | Atualização parcial (inclusive troca de `memberId`). |
| DELETE 🔒 | `/coordinators/:id`      | Remove só o registro de coordenador. O membro continua. |

Body:

```json
{
  "memberId": 1,                    // obrigatório, inteiro (membro existente, ainda não coordenador)
  "position": "Coordenador geral",  // obrigatório
  "description": "Texto de apresentação" // obrigatório
}
```

### Researches: `/researches`

| Método | Rota                       | Descrição |
| ------ | -------------------------- | --------- |
| GET    | `/researches`              | Lista todas. |
| GET    | `/researches/:id`          | Uma pesquisa. |
| GET    | `/researches/:id/members`  | Membros da pesquisa (via `MemberResearch`). |
| GET    | `/researches/:id/projects` | Projetos da pesquisa. |
| POST 🔒   | `/researches`           | Cria. |
| **PUT** 🔒 | `/researches/:id`      | Atualiza. **Repare que é `PUT`, não `PATCH`**, embora o DTO seja parcial. |
| DELETE 🔒 | `/researches/:id`       | Remove. Falha com `500` se ainda houver projetos ou membros vinculados. |

Body: `{ "title": "Visão computacional" }` (obrigatório na criação).

### Projects: `/projects`

| Método | Rota                       | Descrição |
| ------ | -------------------------- | --------- |
| GET    | `/projects`                | Lista todos (sem relações). |
| GET    | `/projects/:id`            | Um projeto (sem relações). |
| GET    | `/projects/title?title=X`  | ⚠️ **Inacessível hoje** (declarada depois de `/:id` → `400`). Busca por título exato. |
| GET    | `/projects/member?name=X`  | ⚠️ **Inacessível hoje** (declarada depois de `/:id` → `400`). Projetos de um membro pelo nome exato. |
| POST 🔒   | `/projects`             | Cria, conecta à pesquisa e, se vier `membersId`, cria os vínculos com membros. |
| PATCH 🔒  | `/projects/:id`         | Atualização parcial (veja a semântica de `membersId` abaixo). |
| DELETE 🔒 | **`/projects/:id/delete`** | Remove. **Repare no sufixo `/delete`**, ao contrário dos outros recursos. Falha com `500` se houver membros vinculados. |

Body:

```json
{
  "title": "Detector de X",          // obrigatório
  "description": "…",               // obrigatório
  "year": 2025,                     // obrigatório, inteiro
  "researchId": 1,                  // obrigatório, inteiro (pesquisa existente)
  "repository": "https://github.com/…", // opcional, URL http(s)
  "featured": true,                 // opcional, boolean (padrão false)
  "membersId": [1, 2, 3]            // opcional, array de inteiros únicos
}
```

Semântica de `membersId` no `PATCH`:

- **ausente** → os membros atuais ficam como estão;
- **presente** (inclusive `[]`) → a lista é **substituída**: todos os vínculos são apagados e os novos são criados. `[]` deixa o projeto sem membros.

> O `ProjectsService` também tem `findByResearchId`, mas nenhuma rota usa esse método. Para essa consulta existe `GET /researches/:id/projects`.

### News: `/news`

| Método | Rota        | Descrição |
| ------ | ----------- | --------- |
| GET    | `/news`     | Lista todas (sem ordenação explícita). |
| GET    | `/news/:id` | Uma notícia. |
| POST 🔒   | `/news`  | Cria. |
| PATCH 🔒  | `/news/:id` | Atualização parcial. |
| DELETE 🔒 | `/news/:id` | Remove. |

Body:

```json
{
  "title": "Título",                          // obrigatório
  "summary": "Resumo",                        // obrigatório
  "category": "Evento",                       // obrigatório (texto livre)
  "publishedAt": "2026-09-28T12:00:00.000Z",  // obrigatório, data ISO 8601
  "image": "https://…/foto.jpg"               // opcional, URL http(s)
}
```

### Painel

| Método | Rota       | Descrição |
| ------ | ---------- | --------- |
| GET    | `/admin/`  | Painel administrativo (arquivos estáticos de `admin/`). |
| GET    | `/docs`      | Swagger UI. |
| GET    | `/docs-json` | Especificação OpenAPI 3 em JSON. |

Nenhuma rota responde em `/`, que devolve `404`.

---

## Painel administrativo

Fica em **`/admin/`**. É uma SPA sem build e sem dependências: um único `admin.js`, que obedece à CSP descrita acima. A API serve o painel a partir da pasta `admin/` na raiz do projeto (`join(__dirname, '..', 'admin')`), portanto **a pasta precisa estar ao lado de `dist/`** em produção.

O que o painel faz:

- **Login** em `/auth/login`. O token vai para o `sessionStorage` (chave `iara-admin-token`) e some quando a aba fecha. Sem `sessionStorage`, a sessão dura até a página recarregar.
- **Abas** para Notícias, Membros, Coordenação, Projetos e Pesquisas, com listagem em tabela, criação, edição e exclusão (com confirmação).
- **Lookups:** campos de relação (`memberId`, `researchId`, `membersId`) viram `<select>` preenchido por `GET /members` e `GET /researches`, e as tabelas mostram o nome no lugar do ID.
- **Particularidades de cada recurso** já resolvidas no código: `PUT` em pesquisas e `DELETE /projects/:id/delete` em projetos.
- **Edição:** apagar um campo opcional envia `null` e limpa o valor no banco. No multiselect de membros do projeto, **deixar sem seleção mantém** a lista atual e selecionar **substitui** a lista.
- **Datas:** `publishedAt` usa `datetime-local` no fuso do navegador e é convertida para ISO/UTC no envio.
- **Erros:** um `401` fora do login devolve à tela de login ("Sua sessão expirou"), `429` mostra "Muitas tentativas", e as mensagens de validação da API aparecem no formulário.
- **Sair** só apaga o token local. Não há revogação no servidor: o JWT continua válido até expirar.

O que o painel **não** faz: gerenciar vínculos membro ↔ pesquisa (`MemberResearch`), porque a API não oferece endpoint para isso.

---

## Testes

Os testes usam **Vitest** (`import { describe, it, vi } from 'vitest'`). Rode com:

```bash
npx vitest run          # roda tudo uma vez
npx vitest              # modo watch
npx vitest run src/auth # só uma pasta
```

> ⚠️ **`npm test`, `npm run test:watch`, `npm run test:cov` e `npm run test:e2e` chamam o Jest**, que não sabe importar `vitest`, e as 13 suítes falham. Até os scripts do `package.json` passarem para o Vitest, use `npx vitest`.

O que existe:

- **Testes unitários** de controllers e services de cada recurso (`src/*/__test__/`), com o Prisma mockado.
- **Testes de auth** (`src/auth/__test__/`): hash e verificação de senha, login.
- **`src/__test__/security.spec.ts`**: sobe o `AppModule` inteiro com o `PrismaService` mockado e verifica pelo HTTP:
  - `GET` público, escrita sem token ou com token inválido → `401`, escrita com token → `201`;
  - campos extras → `400`, escrita aninhada → `400`, URL `javascript:` → `400`, data inválida → `400`;
  - só os campos do DTO chegam ao Prisma;
  - CORS: origens permitidas recebem os headers, outras não; parsing de `CORS_ORIGINS`;
  - painel servido com CSP e assets com o `Content-Type` correto;
  - a sexta tentativa de login é bloqueada (`429`) e o `GET` continua livre;
  - a API não sobe sem `JWT_SECRET` ou com segredo curto.
- **`src/__test__/swagger.spec.ts`**: confere que `/docs` responde, que os 33 endpoints estão documentados e que só as escritas (fora o login) pedem bearer.
- **`test/app.e2e-spec.ts`**: herdado do template do Nest. Espera `GET /` → `"Hello World!"`, rota que não existe mais, e precisa de banco real. **Está desatualizado** e o Vitest não o pega (o padrão `*.spec.ts` não casa com `*.e2e-spec.ts`).

Nenhum teste precisa de banco: todos mockam o Prisma.

---

## Scripts npm

| Script                  | O que faz |
| ----------------------- | --------- |
| `npm run build`         | `nest build` → `dist/` (apaga a pasta antes, `deleteOutDir`). |
| `npm run start`         | Roda com o Nest CLI (sem watch). |
| `npm run start:dev`     | Modo watch. |
| `npm run start:debug`   | Watch com inspector do Node. |
| `npm run start:prod`    | `node dist/main` (exige build). |
| `npm run lint`          | ESLint com `--fix` em `src`, `apps`, `libs` e `test`. |
| `npm run format`        | Prettier em `src/**/*.ts` e `test/**/*.ts` (aspas simples, vírgula final). |
| `npm run hash-password` | Gera o `ADMIN_PASSWORD_HASH` a partir do stdin. |
| `npm test` e variações  | ⚠️ Chamam o Jest e falham hoje. Use `npx vitest run`. |

---

## Deploy

Checklist:

1. `npm ci && npm run build`.
2. Aplique o schema no banco de produção: `npx prisma migrate deploy --config prisma7.config.ts`. Gere antes uma migration nova que reflita o schema atual (veja "Problemas conhecidos").
3. Leve **`dist/`, `admin/`, `node_modules/` e `package.json`** juntos. O painel é lido de `../admin` em relação a `dist/`.
4. Defina as variáveis de ambiente de produção:
   - `JWT_SECRET` forte e exclusivo de produção;
   - `ADMIN_PASSWORD_HASH` gerado a partir de uma senha forte;
   - `CORS_ORIGINS` com o **domínio do site** e **sem** `null` nem `localhost`;
   - `TRUST_PROXY=1` (ou o número certo de saltos) atrás de proxy reverso ou PaaS.
5. `npm run start:prod`.
6. Sirva tudo em **HTTPS**. O token trafega no header `Authorization`.

---

## Problemas conhecidos e armadilhas

Lista do que o código faz hoje e que pode surpreender quem chega ao projeto:

1. **A migration está defasada em relação ao `schema.prisma`.** A única migration (`20260910220208_init`) cria:
   - `Member.entryAt`, enquanto o schema tem `entryYear`;
   - `role`, `linkedin` e `lattes` como `NOT NULL`, enquanto no schema são opcionais;
   - `Project.category`, que não existe no schema, e **nenhuma** coluna `researchId` nem FK `Project → Research`;
   - `Project.featured` sem valor padrão.

   Um banco criado só com `migrate deploy` fica incompatível com o client gerado. Para corrigir, rode `npx prisma migrate dev --name sync-schema --config prisma7.config.ts` e versione a nova migration.
2. **Rotas de busca inacessíveis.** `GET /coordinators/name`, `GET /projects/title` e `GET /projects/member` foram declaradas **depois** de `GET /:id` no controller. O Express casa `/:id` primeiro e o `ParseIntPipe` responde `400`. A correção é mover essas rotas para antes de `@Get(':id')`, como já está feito em `MembersController`. Os testes unitários de controller chamam os métodos direto e não detectam o problema. No Swagger, essas três rotas aparecem com um aviso ⚠️ na descrição.
3. **Rotas fora do padrão:** `PUT /researches/:id`, quando o resto usa `PATCH`, e `DELETE /projects/:id/delete`, quando o resto usa `DELETE /recurso/:id`.
4. **Sem `404` e sem tratamento de erros do Prisma.** `GET` de ID inexistente → `200` com corpo vazio. Update ou delete de ID inexistente, violação de FK ou de unicidade → `500`.
5. **Sem cascata nas exclusões.** Para excluir um membro, primeiro desfaça os vínculos: coordenação, projetos (edite o projeto com outro `membersId`) e pesquisas (por enquanto, só direto no banco).
6. **Nenhum endpoint para `MemberResearch`.** Membros ↔ pesquisas são lidos (`/members/:id/researches`, `/researches/:id/members`), mas só podem ser gravados direto no banco (por exemplo, com `prisma studio`).
7. **As buscas por nome são inconsistentes:** `/members/name` usa igualdade exata com distinção de maiúsculas, enquanto `coordinators.findByName` usa `contains` sem distinção de maiúsculas e devolve só o primeiro resultado.
8. **As listagens não têm ordenação nem paginação.** Elas devolvem tudo, na ordem que o banco escolher.
9. **Os scripts de teste do `package.json` usam Jest**, mas os testes são Vitest (veja [Testes](#testes)). O `test/app.e2e-spec.ts` está obsoleto.
10. **O nome do config do Prisma não é o padrão** (`prisma7.config.ts`), por isso é preciso passar `--config` em todo comando do CLI. O arquivo importa `dotenv/config`, mas o `dotenv` não está declarado no `package.json`: hoje ele vem como dependência transitiva.
11. **O `package.json` declara `"license": "UNLICENSED"`**, enquanto o arquivo `LICENSE` é a LGPL-2.1.
12. **O rate limit fica em memória**, então não serve para várias instâncias e zera a cada restart.
13. **Não há logout no servidor.** Um token vazado vale até expirar. Para invalidar todos de uma vez, troque o `JWT_SECRET`.

---

## Licença

Distribuído sob a **GNU Lesser General Public License v2.1**. Veja [`LICENSE`](LICENSE).
