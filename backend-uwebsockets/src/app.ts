import { App, type TemplatedApp } from 'uWebSockets.js';
import type { OrderLab } from '@nbb/shared';
import { ok } from './http/respond.js';
import { Router } from './http/router.js';
import { registerAdminRoutes } from './routes/admin.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerOrderRoutes } from './routes/orders.js';
import { registerProductRoutes } from './routes/products.js';

export function createApp(service: OrderLab): TemplatedApp {
  const app = App();
  const router = new Router(app, service);

  router.get('/health', {}, () => ok(service.health()));
  registerAuthRoutes(router, service);
  registerProductRoutes(router, service);
  registerOrderRoutes(router, service);
  registerAdminRoutes(router, service);
  router.notFound();

  return app;
}
