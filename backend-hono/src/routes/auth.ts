import { Hono } from 'hono';
import type { OrderLab } from '@nbb/shared';
import type { AppEnv } from '../env.js';
import { limitBody, requireJson } from '../middleware/json-body.js';
import { loginBody } from '../validators.js';

/** Mounted at /auth. */
export function createAuthRoutes(service: OrderLab) {
  return new Hono<AppEnv>().post('/login', requireJson, limitBody, loginBody, (c) =>
    c.json(service.login(c.req.valid('json'))),
  );
}
