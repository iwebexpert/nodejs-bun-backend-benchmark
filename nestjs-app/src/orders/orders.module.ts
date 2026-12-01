import { Module } from '@nestjs/common';
import { OrderLabModule } from '../order-lab.module.js';
import { OrdersController } from './orders.controller.js';

@Module({ imports: [OrderLabModule], controllers: [OrdersController] })
export class OrdersModule {}
