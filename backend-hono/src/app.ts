import { Hono } from 'hono';
import type { OrderLab } from '@nbb/shared';
import type { AppEnv } from './env.js';
import { authenticate } from './middleware/auth.js';
import { notFound, onError } from './middleware/errors.js';
import { requestId } from './middleware/request-id.js';
import { createAdminRoutes } from './routes/admin.js';
import { createAuthRoutes } from './routes/auth.js';
import { createOrderRoutes } from './routes/orders.js';
import { createProductRoutes } from './routes/products.js';

export type App = Hono<AppEnv>;

/** Hono adds no x-powered-by and no ETag unless the corresponding middleware is used. */
export function createApp(service: OrderLab): App {
  const app = new Hono<AppEnv>();

  app.use(requestId);

  app.get('/health', (c) => c.json(service.health()));
  app.get('/me', authenticate(service), (c) => c.json(service.getProfile(c.get('principal'))));

  app.route('/auth', createAuthRoutes(service));
  app.route('/products', createProductRoutes(service));
  app.route('/orders', createOrderRoutes(service));
  app.route('/admin', createAdminRoutes(service));

  app.notFound(notFound);
  app.onError(onError);
  return app;
}
