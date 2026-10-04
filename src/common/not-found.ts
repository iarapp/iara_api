import { NotFoundException } from '@nestjs/common';

/** Devolve o valor ou responde 404 quando o service não encontrou o registro. */
export function orNotFound<T>(value: T | null): T {
  if (value === null || value === undefined) {
    throw new NotFoundException('Registro não encontrado');
  }

  return value;
}
