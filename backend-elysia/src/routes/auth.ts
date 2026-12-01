import { Elysia } from 'elysia';
import { loginBodySchema, validate, type OrderLab } from '@nbb/shared';
import { jsonBody } from '../plugins/json-body.js';

export const authRoutes = (service: OrderLab) =>
  new Elysia({ prefix: '/auth' })
    .use(jsonBody)
    .post('/login', ({ body }) => service.login(validate(loginBodySchema, body, 'body')), { jsonBody: true });
