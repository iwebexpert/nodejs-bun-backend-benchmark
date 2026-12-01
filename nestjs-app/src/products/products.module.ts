import { Module } from '@nestjs/common';
import { OrderLabModule } from '../order-lab.module.js';
import { ProductsController } from './products.controller.js';

@Module({ imports: [OrderLabModule], controllers: [ProductsController] })
export class ProductsModule {}
