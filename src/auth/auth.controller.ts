import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';

import { ApiErrorDto, ApiValidationError } from '../common/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponse } from './entities/login-response.entity';
import { Public } from './public.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @ApiOperation({
    summary: 'Login do administrador',
    description:
      'Público. Limitado a 5 tentativas por minuto por IP. ' +
      'Devolve o JWT exigido pelas rotas de escrita.',
  })
  @ApiOkResponse({ type: LoginResponse })
  @ApiValidationError()
  @ApiUnauthorizedResponse({
    description: 'Usuário ou senha inválidos',
    type: ApiErrorDto,
  })
  @ApiTooManyRequestsResponse({ description: 'Muitas tentativas de login' })
  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  login(@Body() data: LoginDto) {
    return this.service.login(data);
  }
}
