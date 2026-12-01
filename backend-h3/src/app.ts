import { H3 } from 'h3';
import type { OrderLab } from '@nbb/shared';
import { authenticate, principalOf } from './middleware/auth.js';
import { renderProblem } from './middleware/errors.js';
import { requestId } from './middleware/request-id.js';
import { adminRoutes } from './routes/admin.js';
import { authRoutes } from './routes/auth.js';
import { orderRoutes } from './routes/orders.js';
import { productRoutes } from './routes/products.js';

/** h3 adds no x-powered-by and no ETag; handler results are serialized as JSON by h3. */
export function createApp(service: OrderLab): H3 {
  return (
    new H3({
      // h3 would console.error every non-HTTPError throw (including each AppError); the onError hook
      // logs the unexpected ones itself.
      silent: true,
      // Route undecodable paths (e.g. /products/%ZZ) like any other path: 404 or 400 path validation,
      // instead of h3's pre-routing 400 HTTPError, which is not a contract problem. Paths are never decoded here.
      allowMalformedURL: true,
      onError: renderProblem,
    })
      .use(requestId)
      .get('/health', () => service.health())
      .get('/me', (event) => service.getProfile(principalOf(event)), { middleware: [authenticate(service)] })
      // Nested apps: mount() copies their routes (with route middleware) into this app's router.
      .mount('/auth', authRoutes(service))
      .mount('/products', productRoutes(service))
      .mount('/orders', orderRoutes(service))
      .mount('/admin', adminRoutes(service))
  );
}
