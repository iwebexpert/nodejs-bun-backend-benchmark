import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { loginBodySchema, OrderLab, type LoginBody, type LoginResponseDto } from '@nbb/shared';
import { ConsumesJson } from '../http/consumes-json.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly orderLab: OrderLab) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ConsumesJson()
  login(@Body({ schema: loginBodySchema }) body: LoginBody): LoginResponseDto {
    return this.orderLab.login(body);
  }
}
