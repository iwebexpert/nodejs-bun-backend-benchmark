import { Elysia } from 'elysia';
import { AppError, Errors, toProblemResponse } from '@nbb/shared';

/**
 * Central error hook: every failure becomes an RFC 9457 problem.
 * A `Response` is returned (not a plain object) because the Node adapter forces
 * `content-type: application/json` on plain objects; Elysia merges `set.headers`
 * (x-request-id) into it on every adapter.
 */
export const problemDetails = new Elysia({ name: 'problem-details' }).onError({ as: 'global' }, ({ code, error }) => {
  let appError: AppError;
  if (error instanceof AppError) appError = error;
  else if (code === 'NOT_FOUND') appError = Errors.routeNotFound();
  else {
    console.error(error);
    appError = Errors.internal();
  }
  const problem = toProblemResponse(appError);
  return new Response(JSON.stringify(problem.body), { status: problem.status, headers: problem.headers });
});
