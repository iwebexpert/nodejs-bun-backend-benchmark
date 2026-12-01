import { Elysia } from 'elysia';
import { idParamsSchema, productListQuerySchema, validate, type OrderLab } from '@nbb/shared';

export const productsRoutes = (service: OrderLab) =>
  new Elysia({ prefix: '/products' })
    .get('/', ({ query }) => service.listProducts(validate(productListQuerySchema, query, 'query')))
    .get('/:id', ({ params }) => service.getProduct(validate(idParamsSchema, params, 'path').id));
