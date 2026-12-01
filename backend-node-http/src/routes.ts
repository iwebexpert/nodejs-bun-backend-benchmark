import type { IncomingMessage } from 'node:http';
import {
  createOrderBodySchema,
  idParamsSchema,
  loginBodySchema,
  orderListQuerySchema,
  productListQuerySchema,
  validate,
  type OrderLab,
} from '@nbb/shared';
import { authenticate, requireRole } from './auth.js';
import { ok, readJsonBody, type JsonResponse } from './http.js';
import { Router, type Params } from './router.js';

export interface RequestContext {
  readonly req: IncomingMessage;
  readonly params: Params;
  readonly query: Record<string, string>;
}

/** Handlers return their response (or throw); `app.ts` writes it. Each handler follows the contract precedence. */
export type Handler = (context: RequestContext) => JsonResponse | Promise<JsonResponse>;

export function createRouter(service: OrderLab): Router<Handler> {
  return new Router<Handler>()
    .add('GET', '/health', () => ok(service.health()))

    .add('POST', '/auth/login', async ({ req }) => {
      const body = validate(loginBodySchema, await readJsonBody(req), 'body');
      return ok(service.login(body));
    })

    .add('GET', '/me', ({ req }) => ok(service.getProfile(authenticate(service, req))))

    .add('GET', '/products', ({ query }) => ok(service.listProducts(validate(productListQuerySchema, query, 'query'))))

    .add('GET', '/products/:id', ({ params }) => {
      const { id } = validate(idParamsSchema, params, 'path');
      return ok(service.getProduct(id));
    })

    .add('GET', '/orders', ({ req, query }) => {
      const principal = authenticate(service, req);
      return ok(service.listOrders(principal, validate(orderListQuerySchema, query, 'query')));
    })

    .add('GET', '/orders/:id', ({ req, params }) => {
      const principal = authenticate(service, req);
      const { id } = validate(idParamsSchema, params, 'path');
      return ok(service.getOrder(principal, id));
    })

    .add('POST', '/orders', async ({ req }) => {
      const principal = requireRole(service, req, 'customer');
      const body = validate(createOrderBodySchema, await readJsonBody(req), 'body');
      const order = service.createOrder(principal, body);
      return { status: 201, body: order, headers: { location: `/orders/${order.id}` } };
    })

    .add('GET', '/admin/stats', ({ req }) => {
      requireRole(service, req, 'admin');
      return ok(service.getAdminStats());
    });
}
