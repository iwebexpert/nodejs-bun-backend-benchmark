import { Hono } from 'hono';
import type { OrderLab } from '@nbb/shared';
import type { AppEnv } from '../env.js';
import { authenticate, requireRole } from '../middleware/auth.js';

/** Mounted at /admin. */
export function createAdminRoutes(service: OrderLab) {
  return new Hono<AppEnv>().get('/stats', authenticate(service), requireRole('admin'), (c) =>
    c.json(service.getAdminStats()),
  );
}
