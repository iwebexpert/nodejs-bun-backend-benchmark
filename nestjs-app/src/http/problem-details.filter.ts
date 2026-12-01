import type { IncomingHttpHeaders } from 'node:http';
import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Inject, NotFoundException } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { AppError, Errors, REQUEST_ID_HEADER, toProblemResponse } from '@nbb/shared';
import { APP_OPTIONS, type OrderLabAppOptions } from '../app-options.js';
import { requestIdOf } from './request-id.js';

/**
 * Global catch-everything filter: every error becomes an RFC 9457 problem, written through the
 * HTTP adapter so that the same filter serves Express, Fastify and the NodeAdapter.
 */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  constructor(
    private readonly adapterHost: HttpAdapterHost,
    @Inject(APP_OPTIONS) private readonly options: OrderLabAppOptions,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.adapterHost;
    const http = host.switchToHttp();
    const response: unknown = http.getResponse();
    const error = this.toAppError(exception);
    if (error === undefined) console.error(exception);
    if (httpAdapter.isHeadersSent(response)) {
      httpAdapter.end(response);
      return;
    }

    // Errors of the adapter's body parser are raised before Nest middleware runs on Express and NodeAdapter.
    if (httpAdapter.getHeader(response, REQUEST_ID_HEADER) === undefined) {
      const { headers } = http.getRequest<{ headers: IncomingHttpHeaders }>();
      httpAdapter.setHeader(response, REQUEST_ID_HEADER, requestIdOf(headers));
    }
    const problem = toProblemResponse(error);
    for (const [name, value] of Object.entries(problem.headers)) httpAdapter.setHeader(response, name, value);
    httpAdapter.reply(response, problem.body, problem.status);
  }

  /** Contract error for a thrown value, or undefined for an unexpected one (→ 500, logged). */
  private toAppError(exception: unknown): AppError | undefined {
    if (exception instanceof AppError) return exception;
    if (exception instanceof HttpException) {
      if (exception.cause instanceof AppError) return exception.cause;
      const mapped = this.options.mapAdapterError(exception.cause);
      if (mapped !== undefined) return mapped;
      // Thrown by Nest's router for unmatched routes and unsupported methods.
      if (exception instanceof NotFoundException) return Errors.routeNotFound();
      // Rejected by the adapter's router before any route matched: malformed percent-encoding in the
      // path (URIError, Express and Node adapters) or an over-long path parameter (414, Node adapter).
      if (exception.cause instanceof URIError || exception.getStatus() === 414) return Errors.routeNotFound();
    }
    return undefined;
  }
}
