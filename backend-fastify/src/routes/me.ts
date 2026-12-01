import type { FastifyPluginCallback } from 'fastify';
import { authenticate, principalOf } from '../hooks/auth.js';

/** Registered with prefix /me. */
export const meRoutes: FastifyPluginCallback = (fastify, _options, done) => {
  const service = fastify.orderLab;

  fastify.get('/', { onRequest: authenticate(service) }, (request) => service.getProfile(principalOf(request)));

  done();
};
