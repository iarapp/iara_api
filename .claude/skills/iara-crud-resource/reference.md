# Referência — iara-crud-resource

Detalhes e templates de cada passo do [SKILL.md](SKILL.md). Os exemplos usam um recurso fictício `Event` / `events`; troque nomes e campos. Na dúvida, o código real vence este arquivo: compare com `src/news/` (sem relações) e `src/projects/` (com relações).

## Sumário

1. [Schema e migration](#1-schema-e-migration)
2. [DTOs](#2-dtos)
3. [Entity](#3-entity)
4. [Service](#4-service)
5. [Controller](#5-controller)
6. [Module e AppModule](#6-module-e-appmodule)
7. [Testes](#7-testes)
8. [README](#8-readme)
9. [Mapeamento de tipos](#9-mapeamento-de-tipos)
10. [Armadilhas conhecidas](#10-armadilhas-conhecidas)

---

## 1. Schema e migration

```prisma
// ==============================
// Events
// ==============================

model Event {
  id          Int      @id @default(autoincrement())
  title       String
  description String
  startsAt    DateTime
  link        String?
  researchId  Int?

  research    Research? @relation(fields: [researchId], references: [id])
}
```

- Relação 1:N: crie também o lado inverso no outro model (`events Event[]` dentro de `Research`).
- Relação N:N: crie uma tabela de junção explícita, como `MemberProject` (`@@id([aId, bId])`), e um bloco `// ==== A <-> B` próprio.
- `Int @id @default(autoincrement())` é o padrão de ID; não use UUID.

Comandos, nesta ordem:

```bash
npx prisma format   --config prisma7.config.ts
npx prisma validate --config prisma7.config.ts
npx prisma migrate dev --create-only --name add_events --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

`migrate dev --create-only` precisa de um banco (o `DATABASE_URL` do `.env`; `npm run db:up` sobe o do Docker). Sem banco, pule a migration, diga isso no resumo final e siga com o `generate`, que funciona offline. Abra o `migration.sql` gerado e confira se ele só cria o que você pediu: se aparecer `DROP` de algo existente, pare e avise.

## 2. DTOs

`src/events/dto/create-event.dto.ts`:

```ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

import { HTTP_URL } from '../../common/validation';

export class CreateEventDto {
  @ApiProperty({ example: 'Semana de IA' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Palestras e oficinas do laboratório' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({
    format: 'date-time',
    description: 'Data ISO 8601',
    example: '2026-09-28T12:00:00.000Z',
  })
  @IsDateString()
  startsAt!: string;

  @ApiPropertyOptional({
    nullable: true,
    format: 'uri',
    description: 'URL http(s)',
    example: 'https://example.com/evento',
  })
  @IsUrl(HTTP_URL)
  @IsOptional()
  link?: string;

  @ApiPropertyOptional({
    type: 'integer',
    nullable: true,
    description: 'ID de uma pesquisa existente',
    example: 1,
  })
  @IsInt()
  @IsOptional()
  researchId?: number;
}
```

`src/events/dto/update-event.dto.ts`:

```ts
import { PartialType } from '@nestjs/swagger';
import { CreateEventDto } from './create-event.dto';

export class UpdateEventDto extends PartialType(CreateEventDto) {}
```

Lista de IDs para N:N (copiado de `CreateProjectDto.membersId`):

```ts
@ApiPropertyOptional({
  type: 'integer',
  isArray: true,
  uniqueItems: true,
  description:
    'IDs dos membros. No PATCH: ausente mantém os atuais; ' +
    'presente (inclusive `[]`) substitui a lista inteira.',
  example: [1, 2],
})
@IsOptional()
@IsArray()
@ArrayUnique()
@IsInt({ each: true })
membersId?: number[];
```

## 3. Entity

Descreve o que o Prisma devolve (não o DTO). `src/events/entities/event.entity.ts`:

```ts
import { ApiProperty } from '@nestjs/swagger';

export class Event {
  @ApiProperty({ type: 'integer', example: 1 })
  id!: number;

  @ApiProperty({ example: 'Semana de IA' })
  title!: string;

  @ApiProperty({ example: 'Palestras e oficinas do laboratório' })
  description!: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-09-28T12:00:00.000Z' })
  startsAt!: Date;

  @ApiProperty({ type: String, nullable: true, example: 'https://example.com/evento' })
  link!: string | null;

  @ApiProperty({ type: 'integer', nullable: true, example: 1 })
  researchId!: number | null;
}
```

Campos anuláveis: `type` explícito + `nullable: true` + `| null` no tipo TS.

## 4. Service

```ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.event.findMany();
  }

  async findOne(id: number) {
    return this.prisma.event.findUnique({ where: { id } });
  }

  async create(data: CreateEventDto) {
    return this.prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        startsAt: new Date(data.startsAt),
        link: data.link,
        researchId: data.researchId,
      },
    });
  }

  async update(id: number, data: UpdateEventDto) {
    return this.prisma.event.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        startsAt: data.startsAt === undefined ? undefined : new Date(data.startsAt),
        link: data.link,
        researchId: data.researchId,
      },
    });
  }

  async delete(id: number) {
    return this.prisma.event.delete({ where: { id } });
  }
}
```

- Passe os campos **um a um** (padrão de `members` e `projects`), não `...data`. Isso impede que um campo novo do DTO vá ao banco sem querer.
- `findOne` devolve `null` quando não acha; quem transforma em 404 é o controller.
- N:N no create: `members: data.membersId && { create: data.membersId.map((memberId) => ({ member: { connect: { id: memberId } } })) }`. No update, o mesmo com `deleteMany: {}` antes do `create` (ver `members.service.ts`).
- ID relacionado inexistente vira 400 sozinho, pelo `PrismaExceptionFilter`.

## 5. Controller

```ts
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Event } from './entities/event.entity';
import { orNotFound } from '../common/not-found';
import { ApiIdParam, ApiNotFound, ApiValidationError, ApiWrite } from '../common/swagger';

@ApiTags('events')
@Controller('events')
export class EventsController {
  constructor(private readonly service: EventsService) {}

  @ApiOperation({ summary: 'Lista todos os eventos' })
  @ApiOkResponse({ type: [Event] })
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({ summary: 'Busca um evento' })
  @ApiIdParam()
  @ApiNotFound()
  @ApiOkResponse({ type: Event })
  @ApiValidationError()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return orNotFound(await this.service.findOne(id));
  }

  @ApiOperation({ summary: 'Cria um evento' })
  @ApiCreatedResponse({ type: Event })
  @ApiValidationError()
  @ApiWrite()
  @Post()
  create(@Body() data: CreateEventDto) {
    return this.service.create(data);
  }

  @ApiOperation({ summary: 'Atualiza parcialmente um evento' })
  @ApiIdParam()
  @ApiNotFound()
  @ApiOkResponse({ type: Event })
  @ApiValidationError()
  @ApiWrite()
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateEventDto) {
    return this.service.update(id, data);
  }

  @ApiOperation({ summary: 'Remove um evento' })
  @ApiIdParam()
  @ApiNotFound()
  @ApiOkResponse({ type: Event, description: 'Registro removido' })
  @ApiValidationError()
  @ApiWrite()
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.delete(id);
  }
}
```

- Use `PATCH /<plural>/:id` e `DELETE /<plural>/:id`. **Não** copie o `PUT /researches/:id` nem o `DELETE /projects/:id/delete`: são exceções legadas.
- Rotas de busca extras (ex.: `GET /events/title`) devem ser declaradas **antes** de `@Get(':id')`, senão o `/:id` as captura (há teste disso em `src/__test__/errors.spec.ts`).

## 6. Module e AppModule

```ts
import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [EventsService],
  controllers: [EventsController],
})
export class EventsModule {}
```

Em `src/app.module.ts`: importe `EventsModule` e adicione-o ao array `imports`, perto dos outros módulos de recurso.

## 7. Testes

Siga `src/news/__test__/` como molde. Prisma e service são objetos de `vi.fn()`, instanciados à mão (sem `Test.createTestingModule`):

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EventsService } from '../events.service';
import { PrismaService } from '../../prisma/prisma.service';

const prismaMock = {
  event: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
};

beforeEach(() => {
  vi.clearAllMocks();
  service = new EventsService(prismaMock as unknown as PrismaService);
});
```

Cobertura mínima esperada:

| Arquivo | Casos |
| --- | --- |
| `events.service.spec.ts` | `findAll`; `findOne` achando e devolvendo `null`; `create` (confere o `data` exato passado ao Prisma, inclusive a conversão de data); `create` sem campos opcionais; `update` parcial; `delete`. N:N: `create` com e sem a lista de IDs e `update` com `deleteMany`. |
| `events.controller.spec.ts` | Cada handler repassa os argumentos ao service e devolve o resultado. `findOne` com `null` lança `NotFoundException`. |
| `src/__test__/swagger.spec.ts` | Some as rotas novas ao `toHaveLength(...)` (CRUD padrão = +5) e, se quiser, inclua uma delas no `arrayContaining`. |

O teste de `swagger.spec.ts` "exige bearer só nas escritas" já cobre o `@ApiWrite()`: se ele falhar, faltou o decorator em alguma rota.

## 8. README

- "Estrutura do repositório": linha `│   ├── events/               # CRUD de eventos`.
- "Referência dos endpoints": seção `### Events: \`/events\`` no formato das outras (tabela método / rota / auth / descrição + body de exemplo).
- "Modelo de dados": acrescente o model e as relações.
- "Testes": atualize o número de endpoints citado ("os 33 endpoints").

## 9. Mapeamento de tipos

| Prisma | DTO (validação) | Swagger no DTO | Entity |
| --- | --- | --- | --- |
| `String` | `@IsString() @IsNotEmpty()` | `@ApiProperty({ example })` | `string` |
| `String?` | `@IsString() @IsOptional() @IsNotEmpty()` | `@ApiPropertyOptional({ nullable: true })` | `type: String, nullable: true` · `string \| null` |
| `String?` com URL | `@IsUrl(HTTP_URL) @IsOptional()` | `format: 'uri', description: 'URL http(s)'` | idem acima |
| `Int` | `@IsInt()` | `type: 'integer'` | `type: 'integer'` · `number` |
| `Boolean @default(false)` | `@IsBoolean() @IsOptional()` | `@ApiPropertyOptional({ default: false })` | `boolean` |
| `DateTime` | `@IsDateString()` (tipo `string`) | `format: 'date-time'` | `type: String, format: 'date-time'` · `Date` |
| FK `xId Int` | `@IsInt()` | `description: 'ID de um(a) X existente'` | `type: 'integer'` |
| N:N | `@IsArray() @ArrayUnique() @IsInt({ each: true })` | `isArray: true, uniqueItems: true` | não entra na entity padrão |

## 10. Armadilhas conhecidas

- Esquecer `--config prisma7.config.ts` faz o CLI procurar `prisma.config.ts` e falhar sem achar o schema.
- Esquecer o `prisma generate`: o TypeScript não acha `this.prisma.event` e o build quebra.
- `PartialType` de `@nestjs/mapped-types` compila, mas o Swagger do PATCH fica vazio.
- O body não converte tipos: `"2025"` em campo `@IsInt()` dá 400. Isso é desejado; não adicione `@Type(() => Number)`.
- Exclusão de registro com vínculos responde 409 (não há cascata). Não adicione `onDelete: Cascade` sem pedido.
- Se o painel `admin/` precisar listar o recurso novo, isso é outra tarefa: `admin/admin.js` não é coberto por esta skill.
