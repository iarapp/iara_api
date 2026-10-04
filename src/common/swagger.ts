import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiProperty,
  ApiPropertyOptional,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

export const BEARER_AUTH = 'bearer';

export class ApiErrorDto {
  @ApiProperty({ type: 'integer', example: 400 })
  statusCode!: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: ['property foo should not exist'],
  })
  message!: string | string[];

  @ApiPropertyOptional({ example: 'Bad Request' })
  error?: string;
}

export const ApiIdParam = (description = 'ID numérico do registro') =>
  ApiParam({ name: 'id', type: Number, description, example: 1 });

export const ApiValidationError = () =>
  ApiBadRequestResponse({
    description:
      'Body ou parâmetros inválidos, campos não declarados no DTO ou ID relacionado inexistente',
    type: ApiErrorDto,
  });

export const ApiNotFound = () =>
  ApiNotFoundResponse({
    description: 'Nenhum registro com esse ID',
    type: ApiErrorDto,
  });

/**
 * Escritas exigem `Authorization: Bearer <token>` (ver WriteGuard). Erros do
 * banco são traduzidos pelo PrismaExceptionFilter (404, 400 ou 409).
 */
export const ApiWrite = () =>
  applyDecorators(
    ApiBearerAuth(BEARER_AUTH),
    ApiUnauthorizedResponse({
      description: 'Token de acesso ausente, inválido ou expirado',
      type: ApiErrorDto,
    }),
    ApiConflictResponse({
      description:
        'Violação de unicidade ou exclusão de registro que ainda possui vínculos',
      type: ApiErrorDto,
    }),
  );
