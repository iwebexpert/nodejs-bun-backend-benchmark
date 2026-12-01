import type { IncomingMessage } from 'node:http';
import { Errors, type OrderLab, type Principal, type Role } from '@nbb/shared';

/** Verifies the bearer token (401 on any problem) and returns the caller. */
export function authenticate(service: OrderLab, req: IncomingMessage): Principal {
  return service.authenticate(req.headers.authorization);
}

/** Authenticates, then requires a role (403 otherwise). */
export function requireRole(service: OrderLab, req: IncomingMessage, role: Role): Principal {
  const principal = authenticate(service, req);
  if (principal.role !== role) throw Errors.forbidden();
  return principal;
}
