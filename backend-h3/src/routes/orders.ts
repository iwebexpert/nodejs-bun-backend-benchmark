import { getValidatedQuery, getValidatedRouterParams, H3, readValidatedBody } from 'h3';
import { createOrderBodySchema, idParamsSchema, orderListQuerySchema, type OrderLab } from '@nbb/shared';
import { authenticate, principalOf, requireRole } from '../middleware/auth.js';
import { jsonBody, rejectMalformedJson } from '../middleware/json-body.js';
import { invalid } from '../validation.js';

/** Mounted at /orders. Route middleware (not `use`) so unknown sub-paths answer 404 before authentication. */
export function orderRoutes(service: OrderLab): H3 {
  const auth = authenticate(service);

  return new H3()
    .get(
      '/',
      async (event) => {
        const query = await getValidatedQuery(event, orderListQuerySchema, invalid.query);
        return service.listOrders(principalOf(event), query);
      },
      { middleware: [auth] },
    )
    .get(
      '/:id',
      async (event) => {
        const { id } = await getValidatedRouterParams(event, idParamsSchema, invalid.path);
        return service.getOrder(principalOf(event), id);
      },
      { middleware: [auth] },
    )
    .post(
      '/',
      async (event) => {
        const body = await readValidatedBody(event, createOrderBodySchema, invalid.body).catch(rejectMalformedJson);
        const order = service.createOrder(principalOf(event), body);
        event.res.status = 201;
        event.res.headers.set('location', `/orders/${order.id}`);
        return order;
      },
      { middleware: [auth, requireRole('customer'), ...jsonBody] },
    );
}
