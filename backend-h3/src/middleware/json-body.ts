import { bodyLimit, defineMiddleware, HTTPError, type Middleware } from 'h3';
import { API, Errors, isJsonContentType } from '@nbb/shared';

/**
 * h3's `requireContentType` answers a missing header with 400 and a malformed one with 422; the contract wants 415.
 * An empty body is not JSON (contract: 400 malformed-json); h3's `readBody` would yield `undefined` for it,
 * which would surface as a validation error instead.
 */
const requireJson = defineMiddleware((event) => {
  if (!isJsonContentType(event.req.headers.get('content-type'))) throw Errors.unsupportedMediaType();
  if (event.req.headers.get('content-length') === '0') throw Errors.malformedJson();
});

/**
 * Route middleware for JSON bodies, after authentication so that 401/403 take precedence:
 * 415 → 413 (h3 `bodyLimit`: honest Content-Length up front, otherwise while the body is read).
 */
export const jsonBody: Middleware[] = [requireJson, bodyLimit(API.bodyLimitBytes)];

/**
 * `.catch` handler for `readValidatedBody`: h3's `readBody` rejects unparsable JSON with a plain 400 HTTPError.
 * Validation failures are already contract errors (see `invalid` in validation.ts); a body over the limit is a 413 HTTPError.
 */
export function rejectMalformedJson(error: unknown): never {
  throw HTTPError.isError(error) && error.status === 400 ? Errors.malformedJson() : error;
}
