import type { BunRequest } from 'bun';
import { AppError, REQUEST_ID_HEADER, resolveRequestId, toProblemResponse } from '@nbb/shared';

export type RouteHandler = (req: BunRequest, requestId: string) => Response | Promise<Response>;

export function requestIdOf(req: Request): string {
  return resolveRequestId(req.headers.get(REQUEST_ID_HEADER));
}

/**
 * Turns a route handler into a Bun.serve handler: resolves the request id and maps every thrown or
 * rejected error to a contract problem response (central error mapping). Synchronous handlers stay synchronous.
 */
export function handle(handler: RouteHandler): (req: BunRequest) => Response | Promise<Response> {
  return (req) => {
    const requestId = requestIdOf(req);
    try {
      const response = handler(req, requestId);
      return response instanceof Promise ? response.catch((error: unknown) => problem(error, requestId)) : response;
    } catch (error) {
      return problem(error, requestId);
    }
  };
}

export function json(body: unknown, requestId: string): Response {
  return Response.json(body, { headers: { [REQUEST_ID_HEADER]: requestId } });
}

export function created(body: unknown, location: string, requestId: string): Response {
  return Response.json(body, { status: 201, headers: { location, [REQUEST_ID_HEADER]: requestId } });
}

/** RFC 9457 response for any thrown value; unexpected (non-AppError) errors are logged and become 500. */
export function problem(error: unknown, requestId: string): Response {
  if (!(error instanceof AppError)) console.error(error);
  const { status, headers, body } = toProblemResponse(error);
  // The explicit content-type (application/problem+json) takes precedence over Response.json's default.
  return Response.json(body, { status, headers: { ...headers, [REQUEST_ID_HEADER]: requestId } });
}
