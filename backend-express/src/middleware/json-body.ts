import express, { type RequestHandler } from 'express';
import { API, Errors, isJsonContentType } from '@nbb/shared';

const requireJsonContentType: RequestHandler = (req, _res, next) => {
  if (!isJsonContentType(req.headers['content-type'])) throw Errors.unsupportedMediaType();
  next();
};

/** body-parser turns an empty body into `{}`; the contract treats it as malformed JSON (empty is not JSON). */
function rejectEmptyBody(_req: unknown, _res: unknown, raw: Buffer): void {
  if (raw.length === 0) throw Errors.malformedJson();
}

/**
 * Route-level (not global) so that authentication errors take precedence over body errors.
 * `strict: false` lets JSON primitives through to schema validation (400 validation-error),
 * matching runtimes that use plain JSON.parse. `verify` is body-parser's documented hook on the raw body.
 */
export const jsonBody: RequestHandler[] = [
  requireJsonContentType,
  express.json({ limit: API.bodyLimitBytes, strict: false, type: 'application/json', verify: rejectEmptyBody }),
];
