import { createHash, timingSafeEqual } from 'node:crypto';

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { LoginDto } from './dto/login.dto';
import { verifyPassword } from './password';

function safeEqual(a: string, b: string): boolean {
  const digest = (s: string) => createHash('sha256').update(s).digest();

  return timingSafeEqual(digest(a), digest(b));
}

@Injectable()
export class AuthService {
  private readonly username: string;
  private readonly passwordHash: string;

  constructor(
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    this.username = config.getOrThrow<string>('ADMIN_USERNAME');
    this.passwordHash = config.getOrThrow<string>('ADMIN_PASSWORD_HASH');
  }

  async login({ username, password }: LoginDto) {
    const passwordOk = await verifyPassword(password, this.passwordHash);
    const usernameOk = safeEqual(username, this.username);

    if (!usernameOk || !passwordOk) {
      throw new UnauthorizedException('Usuário ou senha inválidos');
    }

    return {
      accessToken: await this.jwt.signAsync({ sub: this.username }),
    };
  }
}
