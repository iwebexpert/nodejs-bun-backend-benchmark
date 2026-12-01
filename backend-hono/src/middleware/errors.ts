import type { Context, ErrorHandler, NotFoundHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { AppError, Errors, toProblemResponse } from '@nbb/shared';

function problem(c: Context, error: unknown): Response {
  const { status, headers, body } = toProblemResponse(error);
  // Problem statuses are 4xx/5xx with a body; toProblemResponse types them as plain numbers.
  return c.json(body, status as ContentfulStatusCode, headers);
}

/**
 * Hono's `json` validator throws HTTPException(400) only when the body is not valid JSON
 * (the 415 and 413 cases are rejected before it runs).
 */
function toContractError(error: Error): Error {
  if (error instanceof HTTPException && error.status === 400) return Errors.malformedJson();
  return error;
}

export const onError: ErrorHandler = (error, c) => {
  const mapped = toContractError(error);
  if (!(mapped instanceof AppError)) console.error(error);
  return problem(c, mapped);
};

/** Unknown paths and unsupported methods (Hono never answers 405). */
export const notFound: NotFoundHandler = (c) => problem(c, Errors.routeNotFound());
