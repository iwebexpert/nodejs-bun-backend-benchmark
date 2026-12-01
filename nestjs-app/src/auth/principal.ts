import type { IncomingHttpHeaders } from 'node:http';
import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { Errors, type Principal } from '@nbb/shared';

/** The request as the auth guard sees it on every adapter (Express, Fastify and NodeAdapter requests all expose `headers`). */
export interface AuthenticatedRequest {
  headers: IncomingHttpHeaders;
  principal?: Principal;
}

/** Handler parameter: the principal the `AuthGuard` attached to the request. */
export const CurrentPrincipal = createParamDecorator((_data: unknown, context: ExecutionContext): Principal => {
  const { principal } = context.switchToHttp().getRequest<AuthenticatedRequest>();
  if (principal === undefined) throw Errors.missingToken();
  return principal;
});
