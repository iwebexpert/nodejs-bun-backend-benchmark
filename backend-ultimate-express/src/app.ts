import express from 'ultimate-express';
import type { OrderLab } from '@nbb/shared';
import { authenticate, principalOf } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { requestId } from './middleware/request-id.js';
import { createAdminRouter } from './routes/admin.js';
import { createAuthRouter } from './routes/auth.js';
import { createOrdersRouter } from './routes/orders.js';
import { createProductsRouter } from './routes/products.js';

/** ultimate-express does not export its application type; it is what `express()` returns. */
export type App = ReturnType<typeof express>;

export function createApp(service: OrderLab): App {
  // Framework defaults are kept (incl. the worker thread used for static files), as for every other backend.
  const app = express();
  // Contract: no framework fingerprint, no ETag, simple query parser (no nested objects).
  app.disable('x-powered-by');
  app.set('etag', false);
  app.set('query parser', 'simple');
  // Never compile handlers into pre-built native uWS responses (forbidden: pre-built responses).
  app.set('declarative responses', false);

  app.use(requestId);

  app.get('/health', (_req, res) => {
    res.json(service.health());
  });
  app.get('/me', authenticate(service), (req, res) => {
    res.json(service.getProfile(principalOf(req)));
  });

  // Same layout as backend-express: one Router per resource, mounted on its own prefix.
  app.use('/auth', createAuthRouter(service));
  app.use('/products', createProductsRouter(service));
  app.use('/orders', createOrdersRouter(service));
  app.use('/admin', createAdminRouter(service));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
