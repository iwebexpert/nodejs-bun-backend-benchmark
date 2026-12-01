import { bodyLimit } from 'hono/body-limit';
import { createMiddleware } from 'hono/factory';
import { API, Errors, isJsonContentType } from '@nbb/shared';

/**
 * Hono's `json` validator silently yields `{}` for a non-JSON content type, so the 415 check is explicit.
 * Route-level (like `limitBody`) so that 401/403 take precedence over body errors.
 */
export const requireJson = createMiddleware(async (c, next) => {
  if (!isJsonContentType(c.req.header('content-type'))) throw Errors.unsupportedMediaType();
  await next();
});

/** Content-Length check, or a counting read of chunked bodies; the problem is rendered by `app.onError`. */
export const limitBody = bodyLimit({
  maxSize: API.bodyLimitBytes,
  onError: () => {
    throw Errors.payloadTooLarge();
  },
});
