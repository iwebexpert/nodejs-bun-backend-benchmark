import type { FastifyPluginCallback } from 'fastify';
import { idParamsSchema, productListQuerySchema } from '@nbb/shared';
import type { ZodTypeProvider } from '../validation.js';

/** Registered with prefix /products. Public catalog. */
export const productRoutes: FastifyPluginCallback = (fastify, _options, done) => {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  const service = app.orderLab;

  app.get('/', { schema: { querystring: productListQuerySchema } }, (request) => service.listProducts(request.query));

  app.get('/:id', { schema: { params: idParamsSchema } }, (request) => service.getProduct(request.params.id));

  done();
};
