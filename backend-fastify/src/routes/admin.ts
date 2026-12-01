import type { FastifyPluginCallback } from 'fastify';
import { authenticate, requireRole } from '../hooks/auth.js';

/** Registered with prefix /admin. */
export const adminRoutes: FastifyPluginCallback = (fastify, _options, done) => {
  const service = fastify.orderLab;

  fastify.get('/stats', { onRequest: [authenticate(service), requireRole('admin')] }, () =>
    service.getAdminStats(),
  );

  done();
};
