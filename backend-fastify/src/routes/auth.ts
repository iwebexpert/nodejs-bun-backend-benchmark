import type { FastifyPluginCallback } from 'fastify';
import { loginBodySchema } from '@nbb/shared';
import { acceptJsonBodies, requireJsonContentType } from '../hooks/json-body.js';
import type { ZodTypeProvider } from '../validation.js';

/** Registered with prefix /auth. */
export const authRoutes: FastifyPluginCallback = (fastify, _options, done) => {
  acceptJsonBodies(fastify);
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  const service = app.orderLab;

  app.post('/login', { preParsing: requireJsonContentType, schema: { body: loginBodySchema } }, (request) =>
    service.login(request.body),
  );

  done();
};
