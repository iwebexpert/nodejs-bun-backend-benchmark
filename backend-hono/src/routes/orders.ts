import { Hono } from 'hono';
import type { OrderLab } from '@nbb/shared';
import type { AppEnv } from '../env.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { limitBody, requireJson } from '../middleware/json-body.js';
import { createOrderBody, idParam, orderListQuery } from '../validators.js';

/** Mounted at /orders. */
export function createOrderRoutes(service: OrderLab) {
  // Per route (not `.use('*')`), so unknown sub-paths and methods still produce 404 before authentication.
  const auth = authenticate(service);

  return new Hono<AppEnv>()
    .get('/', auth, orderListQuery, (c) => c.json(service.listOrders(c.get('principal'), c.req.valid('query'))))
    .get('/:id', auth, idParam, (c) => c.json(service.getOrder(c.get('principal'), c.req.valid('param').id)))
    .post('/', auth, requireRole('customer'), requireJson, limitBody, createOrderBody, (c) => {
      const order = service.createOrder(c.get('principal'), c.req.valid('json'));
      return c.json(order, 201, { location: `/orders/${order.id}` });
    });
}
