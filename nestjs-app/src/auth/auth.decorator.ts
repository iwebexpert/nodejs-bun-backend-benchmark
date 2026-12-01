import { applyDecorators, UseGuards } from '@nestjs/common';
import type { Role } from '@nbb/shared';
import { AuthGuard } from './auth.guard.js';
import { Roles, RolesGuard } from './roles.guard.js';

/**
 * Requires a valid bearer token and, if given, one of the roles. Authentication runs before the
 * role check (guard order), and both before interceptors and pipes.
 */
export function Auth(...roles: Role[]): ClassDecorator & MethodDecorator {
  return roles.length === 0
    ? applyDecorators(UseGuards(AuthGuard, RolesGuard))
    : applyDecorators(Roles(roles), UseGuards(AuthGuard, RolesGuard));
}
