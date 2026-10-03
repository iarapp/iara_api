import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { WriteGuard } from './write.guard';

const MIN_SECRET_LENGTH = 32;

export const LOGIN_MAX_ATTEMPTS = 5;
export const LOGIN_WINDOW_MS = 60_000;

@Module({
  imports: [
    ThrottlerModule.forRoot([
      { ttl: LOGIN_WINDOW_MS, limit: LOGIN_MAX_ATTEMPTS },
    ]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.getOrThrow<string>('JWT_SECRET');

        if (secret.length < MIN_SECRET_LENGTH) {
          throw new Error(
            `JWT_SECRET precisa ter pelo menos ${MIN_SECRET_LENGTH} caracteres`,
          );
        }

        return {
          secret,
          signOptions: {
            expiresIn: config.get('JWT_EXPIRES_IN') ?? '1h',
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: APP_GUARD, useClass: WriteGuard },
  ],
})
export class AuthModule {}
