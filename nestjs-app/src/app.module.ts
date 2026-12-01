import { type DynamicModule, type MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AccountModule } from './account/account.module.js';
import { AdminModule } from './admin/admin.module.js';
import { APP_OPTIONS, type OrderLabAppOptions } from './app-options.js';
import { HealthModule } from './health/health.module.js';
import { ProblemDetailsFilter } from './http/problem-details.filter.js';
import { RequestIdMiddleware } from './http/request-id.middleware.js';
import { SchemaValidationPipe } from './http/schema-validation.pipe.js';
import { OrderLabModule } from './order-lab.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { ProductsModule } from './products/products.module.js';
import { ShutdownDeadline } from './shutdown-deadline.js';

/** Root module, identical for every HTTP adapter; only `options` come from the adapter's main.ts. */
@Module({})
export class AppModule implements NestModule {
  static forRoot(options: OrderLabAppOptions): DynamicModule {
    return {
      module: AppModule,
      imports: [OrderLabModule, HealthModule, AccountModule, ProductsModule, OrdersModule, AdminModule],
      providers: [
        { provide: APP_OPTIONS, useValue: options },
        { provide: APP_FILTER, useClass: ProblemDetailsFilter },
        { provide: APP_PIPE, useClass: SchemaValidationPipe },
        ShutdownDeadline,
      ],
    };
  }

  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
