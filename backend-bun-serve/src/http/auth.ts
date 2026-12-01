import { Errors, type OrderLab, type Principal, type Role } from '@nbb/shared';

/** Verifies the bearer token (401 on any problem). */
export function authenticate(service: OrderLab, req: Request): Principal {
  return service.authenticate(req.headers.get('authorization'));
}

/** 403 unless the authenticated principal has the given role. */
export function requireRole(principal: Principal, role: Role): Principal {
  if (principal.role !== role) throw Errors.forbidden();
  return principal;
}
