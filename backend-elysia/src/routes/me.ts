import { Elysia } from 'elysia';
import type { OrderLab } from '@nbb/shared';
import { authentication } from '../plugins/authentication.js';

export const meRoutes = (service: OrderLab) =>
  new Elysia().use(authentication(service)).get('/me', ({ principal }) => service.getProfile(principal), { auth: true });
