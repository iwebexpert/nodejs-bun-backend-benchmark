import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { AppError, Errors, REQUEST_ID_HEADER, toProblemResponse } from '@nbb/shared';

/** Fastify's own errors (by `code`) → contract errors. */
const FASTIFY_ERRORS = new Map<string, () => AppError>([
  ['FST_ERR_CTP_INVALID_MEDIA_TYPE', Errors.unsupportedMediaType],
  ['FST_ERR_CTP_BODY_TOO_LARGE', Errors.payloadTooLarge],
  ['FST_ERR_CTP_INVALID_JSON_BODY', Errors.malformedJson],
  ['FST_ERR_CTP_EMPTY_JSON_BODY', Errors.malformedJson],
  ['FST_ERR_CTP_INVALID_CONTENT_LENGTH', Errors.malformedJson],
  // Router-level failures (undecodable URL, path parameter > 100 chars): no route matched.
  ['FST_ERR_BAD_URL', Errors.routeNotFound],
  ['FST_ERR_MAX_PARAM_LENGTH', Errors.routeNotFound],
]);

function toAppError(error: unknown): AppError | undefined {
  if (error instanceof AppError) return error;
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === 'string' ? FASTIFY_ERRORS.get(code)?.() : undefined;
}

/** Sends any error as an RFC 9457 problem; unexpected errors become 500 and are logged. */
function sendProblem(reply: FastifyReply, error: unknown): void {
  const appError = toAppError(error);
  if (appError === undefined) console.error(error);
  const problem = toProblemResponse(appError ?? error);
  reply.code(problem.status).headers(problem.headers).send(problem.body);
}

export function errorHandler(error: unknown, _request: FastifyRequest, reply: FastifyReply): void {
  sendProblem(reply, error);
}

export function notFoundHandler(_request: FastifyRequest, reply: FastifyReply): void {
  sendProblem(reply, Errors.routeNotFound());
}

/** Router errors bypass the lifecycle (no onRequest hooks), so the request id is set here. */
export function frameworkErrorHandler(error: FastifyError, request: FastifyRequest, reply: FastifyReply): void {
  reply.header(REQUEST_ID_HEADER, request.id);
  sendProblem(reply, error);
}
