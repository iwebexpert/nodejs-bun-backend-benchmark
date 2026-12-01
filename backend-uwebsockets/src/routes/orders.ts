import { createOrderBodySchema, idParamsSchema, orderListQuerySchema, validate, type OrderLab } from '@nbb/shared';
import { created, ok } from '../http/respond.js';
import { principalOf, type Router } from '../http/router.js';

const LIST_QUERY_KEYS = Object.keys(orderListQuerySchema.shape);

export function registerOrderRoutes(router: Router, service: OrderLab): void {
  router.get('/orders', { access: 'authenticated', query: LIST_QUERY_KEYS }, (ctx) =>
    ok(service.listOrders(principalOf(ctx), validate(orderListQuerySchema, ctx.query, 'query'))),
  );

  router.get('/orders/:id', { access: 'authenticated' }, (ctx) => {
    const { id } = validate(idParamsSchema, ctx.params, 'path');
    return ok(service.getOrder(principalOf(ctx), id));
  });

  router.post('/orders', { access: 'customer', jsonBody: true }, (ctx) => {
    const body = validate(createOrderBodySchema, ctx.body, 'body');
    const order = service.createOrder(principalOf(ctx), body);
    return created(order, `/orders/${order.id}`);
  });
}
