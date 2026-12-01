import { Elysia } from 'elysia';
import type { OrderLab } from '@nbb/shared';
import { authentication } from '../plugins/authentication.js';

export const adminRoutes = (service: OrderLab) =>
  new Elysia({ prefix: '/admin' })
    .use(authentication(service))
    .get('/stats', () => service.getAdminStats(), { auth: 'admin' });
