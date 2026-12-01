import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { OrderLab } from '@nbb/shared';
import type { AuthenticatedRequest } from './principal.js';

/** Verifies the bearer token (shared TokenService) and attaches the principal; throws the contract 401. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly orderLab: OrderLab) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.principal = this.orderLab.authenticate(request.headers.authorization);
    return true;
  }
}
