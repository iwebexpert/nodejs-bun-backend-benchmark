import { createMiddleware } from 'hono/factory';
import { Errors, type OrderLab, type Role } from '@nbb/shared';
import type { AppEnv } from '../env.js';

/** Verifies the bearer token (401 on failure) and stores the principal in the context. */
export function authenticate(service: OrderLab) {
  return createMiddleware<AppEnv>(async (c, next) => {
    c.set('principal', service.authenticate(c.req.header('authorization')));
    await next();
  });
}

/** Must run after `authenticate`. */
export function requireRole(role: Role) {
  return createMiddleware<AppEnv>(async (c, next) => {
    if (c.get('principal').role !== role) throw Errors.forbidden();
    await next();
  });
}
