import { Module } from '@nestjs/common';
import { OrderLabModule } from '../order-lab.module.js';
import { HealthController } from './health.controller.js';

@Module({ imports: [OrderLabModule], controllers: [HealthController] })
export class HealthModule {}
