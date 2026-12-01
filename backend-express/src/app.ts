import express, { type Express } from 'express';
import type { OrderLab } from '@nbb/shared';
import { authenticate, principalOf } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { requestId } from './middleware/request-id.js';
import { createAdminRouter } from './routes/admin.js';
import { createAuthRouter } from './routes/auth.js';
import { createOrdersRouter } from './routes/orders.js';
import { createProductsRouter } from './routes/products.js';

export function createApp(service: OrderLab): Express {
  const app = express();
  // Contract: no framework fingerprint, no ETag, simple query parser (no nested objects).
  app.disable('x-powered-by');
  app.set('etag', false);
  app.set('query parser', 'simple');

  app.use(requestId);

  app.get('/health', (_req, res) => {
    res.json(service.health());
  });
  app.get('/me', authenticate(service), (req, res) => {
    res.json(service.getProfile(principalOf(req)));
  });

  // Routers are mounted on their own prefixes: Express 5 (router 2.x) defers via setImmediate
  // whenever a request leaves a mounted router unhandled, so a request should enter only its own router.
  app.use('/auth', createAuthRouter(service));
  app.use('/products', createProductsRouter(service));
  app.use('/orders', createOrdersRouter(service));
  app.use('/admin', createAdminRouter(service));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
