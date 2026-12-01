import { loginBodySchema, validate, type OrderLab } from '@nbb/shared';
import { ok } from '../http/respond.js';
import { principalOf, type Router } from '../http/router.js';

export function registerAuthRoutes(router: Router, service: OrderLab): void {
  router.post('/auth/login', { jsonBody: true }, (ctx) => ok(service.login(validate(loginBodySchema, ctx.body, 'body'))));

  router.get('/me', { access: 'authenticated' }, (ctx) => ok(service.getProfile(principalOf(ctx))));
}
