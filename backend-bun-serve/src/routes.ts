import {
  createOrderBodySchema,
  idParamsSchema,
  loginBodySchema,
  orderListQuerySchema,
  productListQuerySchema,
  validate,
  type OrderLab,
} from '@nbb/shared';
import { authenticate, requireRole } from './http/auth.js';
import { queryOf, readJsonBody } from './http/request.js';
import { created, handle, json } from './http/respond.js';

/**
 * The whole API as one Bun.serve route table with per-method handlers. Each step is explicit and in
 * contract order: authentication → role → body (415/413/400) → validation (path → query → body) → service.
 */
export function createRoutes(service: OrderLab) {
  return {
    '/health': {
      GET: handle((_req, requestId) => json(service.health(), requestId)),
    },
    '/auth/login': {
      POST: handle(async (req, requestId) => {
        const body = validate(loginBodySchema, await readJsonBody(req), 'body');
        return json(service.login(body), requestId);
      }),
    },
    '/me': {
      GET: handle((req, requestId) => json(service.getProfile(authenticate(service, req)), requestId)),
    },
    '/products': {
      GET: handle((req, requestId) => {
        const query = validate(productListQuerySchema, queryOf(req), 'query');
        return json(service.listProducts(query), requestId);
      }),
    },
    '/products/:id': {
      GET: handle((req, requestId) => {
        const { id } = validate(idParamsSchema, req.params, 'path');
        return json(service.getProduct(id), requestId);
      }),
    },
    '/orders': {
      GET: handle((req, requestId) => {
        const principal = authenticate(service, req);
        const query = validate(orderListQuerySchema, queryOf(req), 'query');
        return json(service.listOrders(principal, query), requestId);
      }),
      POST: handle(async (req, requestId) => {
        const principal = requireRole(authenticate(service, req), 'customer');
        const body = validate(createOrderBodySchema, await readJsonBody(req), 'body');
        const order = service.createOrder(principal, body);
        return created(order, `/orders/${order.id}`, requestId);
      }),
    },
    '/orders/:id': {
      GET: handle((req, requestId) => {
        const principal = authenticate(service, req);
        const { id } = validate(idParamsSchema, req.params, 'path');
        return json(service.getOrder(principal, id), requestId);
      }),
    },
    '/admin/stats': {
      GET: handle((req, requestId) => {
        requireRole(authenticate(service, req), 'admin');
        return json(service.getAdminStats(), requestId);
      }),
    },
  };
}
