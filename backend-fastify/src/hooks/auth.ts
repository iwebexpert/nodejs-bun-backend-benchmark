import type { onRequestHookHandler } from 'fastify';
import { Errors, type OrderLab, type Principal, type Role } from '@nbb/shared';

/** Route-level onRequest hook: verifies the bearer token (401) and sets `request.principal`. */
export function authenticate(service: OrderLab): onRequestHookHandler {
  return (request, _reply, done) => {
    try {
      request.principal = service.authenticate(request.headers.authorization);
    } catch (error) {
      done(error as Error);
      return;
    }
    done();
  };
}

/** Route-level onRequest hook placed after `authenticate`: 403 unless the principal has `role`. */
export function requireRole(role: Role): onRequestHookHandler {
  return (request, _reply, done) => {
    done(request.principal?.role === role ? undefined : Errors.forbidden());
  };
}

export function principalOf(request: { principal: Principal | null }): Principal {
  if (request.principal === null) throw Errors.missingToken();
  return request.principal;
}
