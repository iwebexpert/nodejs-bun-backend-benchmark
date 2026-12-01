import { createMiddleware } from 'hono/factory';
import { REQUEST_ID_HEADER, resolveRequestId } from '@nbb/shared';

/**
 * Custom instead of `hono/request-id`: the built-in middleware accepts `[\w\-=]{1,255}`, while the
 * contract requires `^[A-Za-z0-9._-]{1,64}$` (it would reject `.` and accept `=`).
 */
export const requestId = createMiddleware(async (c, next) => {
  c.header(REQUEST_ID_HEADER, resolveRequestId(c.req.header(REQUEST_ID_HEADER)));
  await next();
});
