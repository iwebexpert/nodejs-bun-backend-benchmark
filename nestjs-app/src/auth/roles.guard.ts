import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Errors, type Role } from '@nbb/shared';
import type { AuthenticatedRequest } from './principal.js';

/** Role metadata for `RolesGuard`, on a handler or a controller (the handler wins). */
export const Roles = Reflector.createDecorator<Role[]>();

/** Throws the contract 403 when the authenticated principal lacks every required role. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);
    if (roles === undefined) return true;
    const { principal } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (principal === undefined || !roles.includes(principal.role)) throw Errors.forbidden();
    return true;
  }
}
