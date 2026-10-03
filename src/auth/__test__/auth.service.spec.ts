import { describe, it, expect, beforeAll, vi } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { hashPassword } from '../password';

describe('AuthService', () => {
  const jwtMock = { signAsync: vi.fn().mockResolvedValue('token-assinado') };
  let service: AuthService;

  beforeAll(async () => {
    const env: Record<string, string> = {
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD_HASH: await hashPassword('senha-correta-123'),
    };
    const config = {
      getOrThrow: (key: string) => {
        if (!(key in env)) throw new Error(`${key} ausente`);
        return env[key];
      },
    };

    service = new AuthService(jwtMock as any, config as any);
  });

  it('should return a token for valid credentials', async () => {
    const result = await service.login({ username: 'admin', password: 'senha-correta-123' });

    expect(result).toEqual({ accessToken: 'token-assinado' });
    expect(jwtMock.signAsync).toHaveBeenCalledWith({ sub: 'admin' });
  });

  it('should reject a wrong password', async () => {
    await expect(service.login({ username: 'admin', password: 'errada' }))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('should reject a wrong username', async () => {
    await expect(service.login({ username: 'outro', password: 'senha-correta-123' }))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('should fail to start without admin credentials', () => {
    const config = { getOrThrow: (key: string) => { throw new Error(`${key} ausente`); } };

    expect(() => new AuthService(jwtMock as any, config as any)).toThrow('ADMIN_USERNAME ausente');
  });
});
