import { Router } from 'ultimate-express';
import { createOrderBodySchema, idParamsSchema, orderListQuerySchema, validate, type OrderLab } from '@nbb/shared';
import { authenticate, principalOf, requireRole } from '../middleware/auth.js';
import { jsonBody } from '../middleware/json-body.js';

export function createOrdersRouter(service: OrderLab): Router {
  const router = Router();
  // Per-route (not router.use) so unknown sub-paths still produce 404 before authentication.
  const auth = authenticate(service);

  router.get('/', auth, (req, res) => {
    const query = validate(orderListQuerySchema, req.query, 'query');
    res.json(service.listOrders(principalOf(req), query));
  });

  router.get('/:id', auth, (req, res) => {
    const { id } = validate(idParamsSchema, req.params, 'path');
    res.json(service.getOrder(principalOf(req), id));
  });

  router.post('/', auth, requireRole('customer'), ...jsonBody, (req, res) => {
    const body = validate(createOrderBodySchema, req.body, 'body');
    const order = service.createOrder(principalOf(req), body);
    res.status(201).location(`/orders/${order.id}`).json(order);
  });

  return router;
}
