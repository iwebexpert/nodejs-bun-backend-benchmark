import type { FastifyPluginCallback } from 'fastify';

export const healthRoutes: FastifyPluginCallback = (fastify, _options, done) => {
  const service = fastify.orderLab;

  fastify.get('/health', () => service.health());

  done();
};
