import { H3, readValidatedBody } from 'h3';
import { loginBodySchema, type OrderLab } from '@nbb/shared';
import { jsonBody, rejectMalformedJson } from '../middleware/json-body.js';
import { invalid } from '../validation.js';

/** Mounted at /auth. */
export function authRoutes(service: OrderLab): H3 {
  return new H3().post(
    '/login',
    async (event) => {
      const body = await readValidatedBody(event, loginBodySchema, invalid.body).catch(rejectMalformedJson);
      return service.login(body);
    },
    { middleware: jsonBody },
  );
}
