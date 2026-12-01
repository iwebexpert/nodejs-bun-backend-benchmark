import { defineMiddleware, type H3Event } from 'h3';
import { REQUEST_ID_HEADER, resolveRequestId } from '@nbb/shared';

/** Global middleware: runs for every request, including unmatched routes. */
export const requestId = defineMiddleware((event) => {
  const id = resolveRequestId(event.req.headers.get(REQUEST_ID_HEADER));
  event.context.requestId = id;
  event.res.headers.set(REQUEST_ID_HEADER, id);
});

/** Falls back to the raw header for errors raised before any middleware ran. */
export function requestIdOf(event: H3Event): string {
  return event.context.requestId ?? resolveRequestId(event.req.headers.get(REQUEST_ID_HEADER));
}
