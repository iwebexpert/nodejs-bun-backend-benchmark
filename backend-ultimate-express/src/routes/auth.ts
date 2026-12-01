import { Router } from 'ultimate-express';
import { loginBodySchema, validate, type OrderLab } from '@nbb/shared';
import { jsonBody } from '../middleware/json-body.js';

/** Mounted at /auth. */
export function createAuthRouter(service: OrderLab): Router {
  const router = Router();

  router.post('/login', ...jsonBody, (req, res) => {
    const body = validate(loginBodySchema, req.body, 'body');
    res.json(service.login(body));
  });

  return router;
}
