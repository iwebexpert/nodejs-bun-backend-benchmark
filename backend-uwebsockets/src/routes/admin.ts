import type { OrderLab } from '@nbb/shared';
import { ok } from '../http/respond.js';
import type { Router } from '../http/router.js';

export function registerAdminRoutes(router: Router, service: OrderLab): void {
  router.get('/admin/stats', { access: 'admin' }, () => ok(service.getAdminStats()));
}
