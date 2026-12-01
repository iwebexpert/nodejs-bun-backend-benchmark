import { Elysia } from 'elysia';
import type { OrderLab } from '@nbb/shared';

export const healthRoutes = (service: OrderLab) => new Elysia().get('/health', () => service.health());
