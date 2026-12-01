import type { FastifyPluginCallback } from 'fastify';
import { createOrderBodySchema, idParamsSchema, orderListQuerySchema } from '@nbb/shared';
import { authenticate, principalOf, requireRole } from '../hooks/auth.js';
import { acceptJsonBodies, requireJsonContentType } from '../hooks/json-body.js';
import type { ZodTypeProvider } from '../validation.js';

/** Registered with prefix /orders. Route-level hooks keep unknown sub-paths a 404 before authentication. */
export const orderRoutes: FastifyPluginCallback = (fastify, _options, done) => {
  acceptJsonBodies(fastify);
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  const service = app.orderLab;
  const auth = authenticate(service);

  app.get('/', { onRequest: auth, schema: { querystring: orderListQuerySchema } }, (request) =>
    service.listOrders(principalOf(request), request.query),
  );

  app.get('/:id', { onRequest: auth, schema: { params: idParamsSchema } }, (request) =>
    service.getOrder(principalOf(request), request.params.id),
  );

  app.post(
    '/',
    {
      onRequest: [auth, requireRole('customer')],
      preParsing: requireJsonContentType,
      schema: { body: createOrderBodySchema },
    },
    (request, reply) => {
      const order = service.createOrder(principalOf(request), request.body);
      reply.code(201).header('location', `/orders/${order.id}`);
      return order;
    },
  );

  done();
};
