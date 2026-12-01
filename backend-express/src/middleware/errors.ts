import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError, Errors, toProblemResponse } from '@nbb/shared';

/** body-parser error types → contract errors. */
const BODY_PARSER_ERRORS: Readonly<Record<string, () => AppError>> = {
  'entity.parse.failed': Errors.malformedJson,
  'entity.too.large': Errors.payloadTooLarge,
  'encoding.unsupported': Errors.unsupportedMediaType,
  'charset.unsupported': Errors.unsupportedMediaType,
};

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(Errors.routeNotFound());
};

/** The router rejects path parameters with invalid percent-encoding (URIError, status 400): no resource matches. */
const isUndecodablePath = (error: unknown): boolean => error instanceof URIError && (error as { status?: unknown }).status === 400;

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const bodyParserType = (error as { type?: unknown } | null)?.type;
  const mapped =
    error instanceof AppError
      ? error
      : isUndecodablePath(error)
        ? Errors.routeNotFound()
        : typeof bodyParserType === 'string' && BODY_PARSER_ERRORS[bodyParserType] !== undefined
          ? BODY_PARSER_ERRORS[bodyParserType]()
          : error;
  if (!(mapped instanceof AppError)) console.error(error);

  const problem = toProblemResponse(mapped);
  res.status(problem.status).set(problem.headers).json(problem.body);
};
