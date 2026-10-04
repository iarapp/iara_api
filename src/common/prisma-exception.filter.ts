import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { Prisma } from '../generated/prisma/client';

type Meta = { model?: string; modelName?: string; operation?: string };

/**
 * Traduz os erros conhecidos do Prisma em respostas HTTP, em vez do 500 genérico:
 *
 * - P2025 (registro não encontrado): 404, ou 400 quando é um ID relacionado
 *   inexistente num `connect` (ex.: `researchId`, `memberId`, `membersId`);
 * - P2002 (unicidade) e P2014 (relação 1:1 já ocupada): 409;
 * - P2003 (FK): 409 no DELETE (há registros dependentes), 400 nas demais
 *   operações (ID relacionado inexistente).
 */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const exception = toHttpException(error, request.method);

    http
      .getResponse<Response>()
      .status(exception.getStatus())
      .json(exception.getResponse());
  }
}

export function toHttpException(
  error: Prisma.PrismaClientKnownRequestError,
  method: string,
): HttpException {
  const meta = (error.meta ?? {}) as Meta;

  switch (error.code) {
    case 'P2025':
      if (meta.operation === 'a nested connect') {
        return new BadRequestException(
          `Registro relacionado não encontrado${meta.model ? ` (${meta.model})` : ''}`,
        );
      }
      return new NotFoundException('Registro não encontrado');

    case 'P2002':
    case 'P2014':
      return new ConflictException(
        'A operação viola uma restrição de unicidade',
      );

    case 'P2003':
      return method === 'DELETE'
        ? new ConflictException(
            'O registro possui vínculos e não pode ser removido',
          )
        : new BadRequestException('Registro relacionado não encontrado');

    default:
      return new InternalServerErrorException();
  }
}
