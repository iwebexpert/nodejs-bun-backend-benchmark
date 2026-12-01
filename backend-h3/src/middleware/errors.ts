import type { H3Event, HTTPError } from 'h3';
import { AppError, Errors, REQUEST_ID_HEADER, toProblemResponse, type ProblemDetails } from '@nbb/shared';
import { requestIdOf } from './request-id.js';

/**
 * h3 hands the hook an HTTPError: thrown non-HTTPError values (AppError, bugs) are wrapped with
 * `cause` = the original value. h3's own errors reaching it here: 404 when no route matches path and
 * method (h3 never answers 405), and 413 from `bodyLimit`.
 */
function toContractError(error: HTTPError): unknown {
  if (error.cause instanceof AppError) return error.cause;
  if (error.unhandled) return error.cause;
  if (error.status === 404) return Errors.routeNotFound();
  if (error.status === 413) return Errors.payloadTooLarge();
  return error;
}

/**
 * Global `onError` hook (app config): renders every error as an RFC 9457 problem. The returned body
 * is serialized by h3 like any handler result, with the status and headers prepared on `event.res`.
 */
export function renderProblem(error: HTTPError, event: H3Event): ProblemDetails {
  const contractError = toContractError(error);
  if (!(contractError instanceof AppError)) console.error(contractError);

  const { status, headers, body } = toProblemResponse(contractError);
  event.res.status = status;
  for (const [name, value] of Object.entries(headers)) event.res.headers.set(name, value);
  event.res.headers.set(REQUEST_ID_HEADER, requestIdOf(event));
  return body;
}
