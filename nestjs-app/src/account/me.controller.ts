import { Controller, Get } from '@nestjs/common';
import { OrderLab, type Principal, type UserProfileDto } from '@nbb/shared';
import { Auth } from '../auth/auth.decorator.js';
import { CurrentPrincipal } from '../auth/principal.js';

@Controller('me')
@Auth()
export class MeController {
  constructor(private readonly orderLab: OrderLab) {}

  @Get()
  profile(@CurrentPrincipal() principal: Principal): UserProfileDto {
    return this.orderLab.getProfile(principal);
  }
}
