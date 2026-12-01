import { H3 } from 'h3';
import type { OrderLab } from '@nbb/shared';
import { authenticate, requireRole } from '../middleware/auth.js';

/** Mounted at /admin. */
export function adminRoutes(service: OrderLab): H3 {
  return new H3().get('/stats', () => service.getAdminStats(), {
    middleware: [authenticate(service), requireRole('admin')],
  });
}
