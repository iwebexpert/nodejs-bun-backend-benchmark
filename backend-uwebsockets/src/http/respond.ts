import type { HttpResponse } from 'uWebSockets.js';
import { AppError, REQUEST_ID_HEADER, toProblemResponse } from '@nbb/shared';

/** What a route handler returns; serialised with JSON.stringify by `respond`. */
export interface JsonReply {
  status: number;
  body: unknown;
  headers?: Readonly<Record<string, string>>;
}

export const ok = (body: unknown): JsonReply => ({ status: 200, body });
export const created = (body: unknown, location: string): JsonReply => ({ status: 201, body, headers: { location } });

/** uWS expects a full status line ("200 OK"), not just the code. Reason phrases as in node:http. */
const STATUS_LINES: Readonly<Record<number, string>> = {
  200: '200 OK',
  201: '201 Created',
  400: '400 Bad Request',
  401: '401 Unauthorized',
  403: '403 Forbidden',
  404: '404 Not Found',
  413: '413 Payload Too Large',
  415: '415 Unsupported Media Type',
  422: '422 Unprocessable Entity',
  500: '500 Internal Server Error',
};

const JSON_CONTENT_TYPE = 'application/json';

/**
 * Runs `produce` and writes its reply, or the RFC 9457 problem for whatever it throws.
 * This is the single place where errors are mapped (the uWS equivalent of an error handler):
 * an exception escaping a uWS callback would terminate the process.
 * The caller must be corked (top level of a route handler, or inside `res.cork`).
 */
export function respond(res: HttpResponse, requestId: string, produce: () => JsonReply): void {
  let reply: JsonReply;
  let payload: string;
  try {
    reply = produce();
    payload = JSON.stringify(reply.body);
  } catch (error) {
    respondWithProblem(res, requestId, error);
    return;
  }
  res.writeStatus(statusLine(reply.status)).writeHeader(REQUEST_ID_HEADER, requestId);
  res.writeHeader('content-type', JSON_CONTENT_TYPE);
  if (reply.headers !== undefined) writeHeaders(res, reply.headers);
  res.end(payload);
}

/**
 * Writes the problem response for `error`; unexpected (non-AppError) errors are logged.
 * `headRequest`: uWS writes whatever body it is given, even for HEAD, so the body is omitted here.
 */
export function respondWithProblem(res: HttpResponse, requestId: string, error: unknown, headRequest = false): void {
  if (!(error instanceof AppError)) console.error(error);
  const problem = toProblemResponse(error);
  const payload = JSON.stringify(problem.body);
  res.writeStatus(statusLine(problem.status)).writeHeader(REQUEST_ID_HEADER, requestId);
  writeHeaders(res, problem.headers);
  if (headRequest) res.endWithoutBody(Buffer.byteLength(payload));
  else res.end(payload);
}

function writeHeaders(res: HttpResponse, headers: Readonly<Record<string, string>>): void {
  for (const name in headers) {
    const value = headers[name];
    if (value !== undefined) res.writeHeader(name, value);
  }
}

function statusLine(status: number): string {
  return STATUS_LINES[status] ?? `${status} Unknown`;
}
