import { defineMiddleware, type H3Event, type Middleware } from 'h3';
import { Errors, type OrderLab, type Principal, type Role } from '@nbb/shared';

/** Route middleware: verifies the bearer token (401) and stores the principal in the event context. */
export function authenticate(service: OrderLab): Middleware {
  return defineMiddleware((event) => {
    event.context.principal = service.authenticate(event.req.headers.get('authorization'));
  });
}

/** Route middleware, after `authenticate`. */
export function requireRole(role: Role): Middleware {
  return defineMiddleware((event) => {
    if (event.context.principal?.role !== role) throw Errors.forbidden();
  });
}

export function principalOf(event: H3Event): Principal {
  const principal = event.context.principal;
  if (principal === undefined) throw Errors.missingToken();
  return principal;
}
