import { Controller, Get } from '@nestjs/common';
import { OrderLab } from '@nbb/shared';

@Controller('health')
export class HealthController {
  constructor(private readonly orderLab: OrderLab) {}

  @Get()
  health(): { status: 'ok' } {
    return this.orderLab.health();
  }
}
