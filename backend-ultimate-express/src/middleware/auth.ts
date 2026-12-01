import type { Request, RequestHandler } from 'ultimate-express';
import { Errors, type OrderLab, type Principal, type Role } from '@nbb/shared';

/** Verifies the bearer token and attaches the principal (synchronous throws reach the error handler). */
export function authenticate(service: OrderLab): RequestHandler {
  return (req, _res, next) => {
    req.principal = service.authenticate(req.headers.authorization);
    next();
  };
}

export function requireRole(role: Role): RequestHandler {
  return (req, _res, next) => {
    if (req.principal?.role !== role) throw Errors.forbidden();
    next();
  };
}

export function principalOf(req: Request): Principal {
  if (req.principal === undefined) throw Errors.missingToken();
  return req.principal;
}
