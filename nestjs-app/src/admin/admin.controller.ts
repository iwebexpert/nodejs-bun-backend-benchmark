import { Controller, Get } from '@nestjs/common';
import { OrderLab, type AdminStatsDto } from '@nbb/shared';
import { Auth } from '../auth/auth.decorator.js';

@Controller('admin')
@Auth('admin')
export class AdminController {
  constructor(private readonly orderLab: OrderLab) {}

  @Get('stats')
  stats(): AdminStatsDto {
    return this.orderLab.getAdminStats();
  }
}
