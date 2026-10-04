import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiInternalServerErrorResponse,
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
      'Body ou parâmetros inválidos, ou campos não declarados no DTO',
    type: ApiErrorDto,
  });

/**
 * Escritas exigem `Authorization: Bearer <token>` (ver WriteGuard) e podem
 * falhar com 500 quando o Prisma rejeita a operação (ID inexistente, FK, unicidade).
 */
export const ApiWrite = () =>
  applyDecorators(
    ApiBearerAuth(BEARER_AUTH),
    ApiUnauthorizedResponse({
      description: 'Token de acesso ausente, inválido ou expirado',
      type: ApiErrorDto,
    }),
    ApiInternalServerErrorResponse({
      description:
        'Erro do banco sem tratamento: registro inexistente, vínculo com ID inexistente, ' +
        'violação de FK (dependentes) ou de unicidade',
      type: ApiErrorDto,
    }),
  );
