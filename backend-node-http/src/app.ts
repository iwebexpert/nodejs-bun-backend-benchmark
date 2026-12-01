import type { RequestListener } from 'node:http';
import { Errors, REQUEST_ID_HEADER, resolveRequestId, type OrderLab } from '@nbb/shared';
import { headerValue, parseTarget, sendJson, sendProblem } from './http.js';
import { createRouter } from './routes.js';

/**
 * The whole request pipeline: request id → route match (404) → handler → JSON response.
 * One try/catch maps every error to a problem response.
 */
export function createRequestListener(service: OrderLab): RequestListener {
  const router = createRouter(service);

  return async (req, res) => {
    res.setHeader(REQUEST_ID_HEADER, resolveRequestId(headerValue(req.headers[REQUEST_ID_HEADER])));
    try {
      const { pathname, query } = parseTarget(req.url ?? '/');
      const route = router.match(req.method ?? '', pathname);
      if (route === undefined) throw Errors.routeNotFound();
      sendJson(res, await route.handler({ req, params: route.params, query }));
    } catch (error) {
      sendProblem(res, error);
    }
  };
}
