import { Module } from '@nestjs/common';
import { OrderLab } from '@nbb/shared';

/** The shared business service, built once by a factory provider and exported to the feature modules. */
@Module({
  providers: [
    {
      provide: OrderLab,
      useFactory: (): OrderLab => new OrderLab({ jwtSecret: process.env['JWT_SECRET'] }),
    },
  ],
  exports: [OrderLab],
})
export class OrderLabModule {}
