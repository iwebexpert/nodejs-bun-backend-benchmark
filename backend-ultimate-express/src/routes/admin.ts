import { Router } from 'ultimate-express';
import type { OrderLab } from '@nbb/shared';
import { authenticate, requireRole } from '../middleware/auth.js';

export function createAdminRouter(service: OrderLab): Router {
  const router = Router();

  router.get('/stats', authenticate(service), requireRole('admin'), (_req, res) => {
    res.json(service.getAdminStats());
  });

  return router;
}
