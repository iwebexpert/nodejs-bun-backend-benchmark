import { Elysia } from 'elysia';
import { Errors, type OrderLab, type Role } from '@nbb/shared';

/**
 * `auth` macro: `{ auth: true }` (any authenticated user) or `{ auth: 'admin' | 'customer' }`.
 * Its `resolve` verifies the bearer token, enforces the role and adds a typed `principal` to the context.
 * Resolve hooks run in the beforeHandle phase, i.e. only for matched routes (404 → 401 → 403).
 */
export const authentication = (service: OrderLab) =>
  new Elysia({ name: 'authentication' }).macro({
    auth: (requirement: true | Role) => ({
      resolve({ headers }) {
        const principal = service.authenticate(headers['authorization']);
        if (requirement !== true && principal.role !== requirement) throw Errors.forbidden();
        return { principal };
      },
    }),
  });
