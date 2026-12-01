import type { ErrorRequestHandler, RequestHandler } from 'ultimate-express';
import { AppError, Errors, toProblemResponse } from '@nbb/shared';

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(Errors.routeNotFound());
};

/** Central RFC 9457 handler. Body-parser errors are already mapped to AppErrors in json-body.ts. */
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (!(error instanceof AppError)) console.error(error);

  const problem = toProblemResponse(error);
  res.status(problem.status).set(problem.headers).json(problem.body);
};
