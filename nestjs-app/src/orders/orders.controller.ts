import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  createOrderBodySchema,
  idParamsSchema,
  OrderLab,
  orderListQuerySchema,
  type CreateOrderBody,
  type IdParams,
  type OrderDetailDto,
  type OrderListQuery,
  type OrderSummaryDto,
  type Page,
  type Principal,
} from '@nbb/shared';
import { Auth } from '../auth/auth.decorator.js';
import { CurrentPrincipal } from '../auth/principal.js';
import { Roles } from '../auth/roles.guard.js';
import { ConsumesJson } from '../http/consumes-json.js';
import { Location } from '../http/location.js';

@Controller('orders')
@Auth()
export class OrdersController {
  constructor(private readonly orderLab: OrderLab) {}

  @Get()
  list(
    @CurrentPrincipal() principal: Principal,
    @Query({ schema: orderListQuerySchema }) query: OrderListQuery,
  ): Page<OrderSummaryDto> {
    return this.orderLab.listOrders(principal, query);
  }

  @Get(':id')
  detail(@CurrentPrincipal() principal: Principal, @Param({ schema: idParamsSchema }) params: IdParams): OrderDetailDto {
    return this.orderLab.getOrder(principal, params.id);
  }

  /** 201 is Nest's default status for POST. */
  @Post()
  @Roles(['customer'])
  @ConsumesJson()
  @Location((order: OrderDetailDto) => `/orders/${order.id}`)
  create(
    @CurrentPrincipal() principal: Principal,
    @Body({ schema: createOrderBodySchema }) body: CreateOrderBody,
  ): OrderDetailDto {
    return this.orderLab.createOrder(principal, body);
  }
}
