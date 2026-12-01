import { Module } from '@nestjs/common';
import { OrderLabModule } from '../order-lab.module.js';
import { AdminController } from './admin.controller.js';

@Module({ imports: [OrderLabModule], controllers: [AdminController] })
export class AdminModule {}
