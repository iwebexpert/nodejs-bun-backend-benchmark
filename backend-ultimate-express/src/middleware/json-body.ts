import express, { type RequestHandler } from 'ultimate-express';
import { API, Errors, isJsonContentType } from '@nbb/shared';

const requireJsonContentType: RequestHandler = (req, _res, next) => {
  if (!isJsonContentType(req.headers['content-type'])) throw Errors.unsupportedMediaType();
  // ultimate-express skips reading a `Content-Length: 0` body (req.body = {}) before any parser hook runs.
  if (req.headers['content-length'] === '0') throw Errors.malformedJson();
  next();
};

/**
 * ultimate-express ships its own JSON parser (not body-parser): only the 413 error keeps body-parser's
 * `type: 'entity.too.large'`; invalid JSON arrives as the bare `SyntaxError` of `JSON.parse` and an
 * unknown Content-Encoding as a plain Error. Mapped where the parser calls `next`, so no other
 * SyntaxError can be mistaken for malformed JSON.
 */
function toContractError(error: unknown): unknown {
  if (error instanceof SyntaxError) return Errors.malformedJson();
  if ((error as { type?: unknown } | null)?.type === 'entity.too.large') return Errors.payloadTooLarge();
  if (error instanceof Error && error.message === 'Unsupported content encoding') return Errors.unsupportedMediaType();
  return error;
}

// The limit must be a string: ultimate-express passes it through `bytes()`, which *formats* a number
// (65536 → '64KB'), so every size comparison is against NaN and a numeric limit disables the check.
/** Empty chunked bodies reach the parser, which would turn them into `{}`; the contract treats them as malformed JSON. */
function rejectEmptyBody(_req: unknown, _res: unknown, raw: Buffer): void {
  if (raw.length === 0) throw Errors.malformedJson();
}

const parseJson = express.json({ limit: `${API.bodyLimitBytes}b`, strict: false, type: () => true, verify: rejectEmptyBody });

const parseJsonBody: RequestHandler = (req, res, next) => {
  parseJson(req, res, (error?: unknown) => next(error === undefined ? undefined : toContractError(error)));
};

/**
 * Route-level (not global) so that authentication errors take precedence over body errors.
 * `type: () => true`: the media type is already checked by `isJsonContentType` (case-insensitive);
 * a string type is compared case-sensitively by ultimate-express and would silently skip parsing.
 * `strict: false` documents the intent (primitives reach schema validation); ultimate-express never
 * rejects primitives anyway.
 */
export const jsonBody: RequestHandler[] = [requireJsonContentType, parseJsonBody];
