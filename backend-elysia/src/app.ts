import { Elysia, type ElysiaAdapter } from 'elysia';
import type { OrderLab } from '@nbb/shared';
import { problemDetails } from './plugins/problem-details.js';
import { requestId } from './plugins/request-id.js';
import { adminRoutes } from './routes/admin.js';
import { authRoutes } from './routes/auth.js';
import { healthRoutes } from './routes/health.js';
import { meRoutes } from './routes/me.js';
import { ordersRoutes } from './routes/orders.js';
import { productsRoutes } from './routes/products.js';

/** `adapter` undefined → Elysia's native Bun adapter. */
export function createApp(service: OrderLab, adapter?: ElysiaAdapter) {
  return new Elysia({ adapter })
    .use(requestId)
    .use(problemDetails)
    .use(healthRoutes(service))
    .use(authRoutes(service))
    .use(meRoutes(service))
    .use(productsRoutes(service))
    .use(ordersRoutes(service))
    .use(adminRoutes(service));
}
