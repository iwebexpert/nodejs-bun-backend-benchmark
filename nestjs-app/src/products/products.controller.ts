import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  idParamsSchema,
  OrderLab,
  productListQuerySchema,
  type IdParams,
  type Page,
  type ProductDetailDto,
  type ProductListQuery,
  type ProductSummaryDto,
} from '@nbb/shared';

@Controller('products')
export class ProductsController {
  constructor(private readonly orderLab: OrderLab) {}

  @Get()
  list(@Query({ schema: productListQuerySchema }) query: ProductListQuery): Page<ProductSummaryDto> {
    return this.orderLab.listProducts(query);
  }

  @Get(':id')
  detail(@Param({ schema: idParamsSchema }) params: IdParams): ProductDetailDto {
    return this.orderLab.getProduct(params.id);
  }
}
