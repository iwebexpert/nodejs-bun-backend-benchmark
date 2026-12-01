import { Elysia } from 'elysia';
import { REQUEST_ID_HEADER, resolveRequestId } from '@nbb/shared';

/**
 * `onRequest` runs before routing, so the header lands in `set.headers` for every response:
 * matched routes, router 404s and everything produced by the error hook.
 */
export const requestId = new Elysia({ name: 'request-id' }).onRequest(({ request, set }) => {
  set.headers[REQUEST_ID_HEADER] = resolveRequestId(request.headers.get(REQUEST_ID_HEADER));
});
