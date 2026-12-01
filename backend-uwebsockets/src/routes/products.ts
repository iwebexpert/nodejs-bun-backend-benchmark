import { idParamsSchema, productListQuerySchema, validate, type OrderLab } from '@nbb/shared';
import { ok } from '../http/respond.js';
import type { Router } from '../http/router.js';

const LIST_QUERY_KEYS = Object.keys(productListQuerySchema.shape);

export function registerProductRoutes(router: Router, service: OrderLab): void {
  router.get('/products', { query: LIST_QUERY_KEYS }, (ctx) =>
    ok(service.listProducts(validate(productListQuerySchema, ctx.query, 'query'))),
  );

  router.get('/products/:id', {}, (ctx) => {
    const { id } = validate(idParamsSchema, ctx.params, 'path');
    return ok(service.getProduct(id));
  });
}
