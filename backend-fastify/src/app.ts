import Fastify, { type FastifyInstance } from 'fastify';
import { API, REQUEST_ID_HEADER, SERVER_TIMEOUTS, resolveRequestId, type OrderLab } from '@nbb/shared';
import { errorHandler, frameworkErrorHandler, notFoundHandler } from './errors.js';
import { adminRoutes } from './routes/admin.js';
import { authRoutes } from './routes/auth.js';
import { healthRoutes } from './routes/health.js';
import { meRoutes } from './routes/me.js';
import { orderRoutes } from './routes/orders.js';
import { productRoutes } from './routes/products.js';
import { zodValidatorCompiler } from './validation.js';

export function buildApp(service: OrderLab): FastifyInstance {
  const app = Fastify({
    logger: false,
    bodyLimit: API.bodyLimitBytes,
    keepAliveTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs,
    requestTimeout: SERVER_TIMEOUTS.requestTimeoutMs,
    // Passed to node:http createServer (Fastify has no dedicated option for it).
    http: { headersTimeout: SERVER_TIMEOUTS.headersTimeoutMs },
    // request.id = a well-formed client x-request-id, otherwise a UUID v4.
    requestIdHeader: false,
    genReqId: (req) => {
      const incoming = req.headers[REQUEST_ID_HEADER];
      return resolveRequestId(typeof incoming === 'string' ? incoming : undefined);
    },
    frameworkErrors: frameworkErrorHandler,
  });

  app.decorate('orderLab', service);
  app.decorateRequest('principal', null);

  // JSON parsing is registered only by the plugins whose routes accept bodies (see hooks/json-body.ts).
  app.removeAllContentTypeParsers();
  app.setValidatorCompiler(zodValidatorCompiler);
  app.setErrorHandler(errorHandler);
  app.setNotFoundHandler(notFoundHandler);

  app.addHook('onRequest', (request, reply, done) => {
    reply.header(REQUEST_ID_HEADER, request.id);
    done();
  });

  app.register(healthRoutes);
  app.register(authRoutes, { prefix: '/auth' });
  app.register(meRoutes, { prefix: '/me' });
  app.register(productRoutes, { prefix: '/products' });
  app.register(orderRoutes, { prefix: '/orders' });
  app.register(adminRoutes, { prefix: '/admin' });

  return app;
}
