import type { IncomingMessage, OutgoingHttpHeaders, ServerResponse } from 'node:http';
import { API, AppError, Errors, isJsonContentType, toProblemResponse } from '@nbb/shared';

const JSON_CONTENT_TYPE = 'application/json; charset=utf-8';

/** A handler's successful outcome; written by `sendJson`. */
export interface JsonResponse {
  status: number;
  body: unknown;
  headers?: OutgoingHttpHeaders;
}

export const ok = (body: unknown): JsonResponse => ({ status: 200, body });

/** Request target split into path and query string. Not `new URL()`: it would treat `//x/...` as a host. */
export function parseTarget(url: string): { pathname: string; query: Record<string, string> } {
  const queryStart = url.indexOf('?');
  if (queryStart === -1) return { pathname: url, query: {} };
  // Repeated keys: the last value wins (unspecified by the contract).
  const query = Object.fromEntries(new URLSearchParams(url.slice(queryStart + 1)));
  return { pathname: url.slice(0, queryStart), query };
}

/** Single value of a request header (Node joins most duplicate headers, `set-cookie` aside). */
export function headerValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Reads and parses a JSON request body in contract order: 415 → 413 → 400 malformed-json.
 * JSON primitives are returned as parsed values and rejected later by schema validation.
 */
export async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  if (!isJsonContentType(req.headers['content-type'])) throw Errors.unsupportedMediaType();
  // A declared oversize body is rejected before reading it; Node discards the unread bytes after the response.
  if (Number(req.headers['content-length']) > API.bodyLimitBytes) throw Errors.payloadTooLarge();
  const text = await readText(req, API.bodyLimitBytes);
  try {
    return JSON.parse(text);
  } catch {
    throw Errors.malformedJson();
  }
}

/** Collects the body as UTF-8, counting bytes; rejects with 413 as soon as `limit` is exceeded (e.g. chunked bodies). */
function readText(req: IncomingMessage, limit: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let received = 0;

    const onData = (chunk: Buffer): void => {
      received += chunk.length;
      if (received <= limit) {
        chunks.push(chunk);
        return;
      }
      cleanup();
      // Stop buffering; the rest of the body is drained and discarded so the keep-alive connection stays usable.
      req.resume();
      reject(Errors.payloadTooLarge());
    };
    const onEnd = (): void => {
      cleanup();
      resolve(Buffer.concat(chunks, received).toString('utf8'));
    };
    const onError = (error: Error): void => {
      cleanup();
      reject(error);
    };
    const cleanup = (): void => {
      req.off('data', onData);
      req.off('end', onEnd);
      req.off('error', onError);
    };

    req.on('data', onData);
    req.on('end', onEnd);
    req.on('error', onError);
  });
}

export function sendJson(res: ServerResponse, { status, body, headers }: JsonResponse): void {
  writeJson(res, status, { 'content-type': JSON_CONTENT_TYPE, ...headers }, body);
}

/** Central error mapping: every thrown value becomes an RFC 9457 problem; unexpected errors are logged. */
export function sendProblem(res: ServerResponse, error: unknown): void {
  if (!(error instanceof AppError)) console.error(error);
  if (res.headersSent) {
    res.destroy();
    return;
  }
  const problem = toProblemResponse(error);
  writeJson(res, problem.status, problem.headers, problem.body);
}

/** Explicit Content-Length: after `writeHead`, Node would otherwise fall back to chunked encoding. */
function writeJson(res: ServerResponse, status: number, headers: OutgoingHttpHeaders, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, { ...headers, 'content-length': Buffer.byteLength(payload) });
  res.end(payload);
}
