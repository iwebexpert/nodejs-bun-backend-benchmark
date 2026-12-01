import type { HttpRequest, HttpResponse, TemplatedApp } from 'uWebSockets.js';
import {
  Errors,
  REQUEST_ID_HEADER,
  isJsonContentType,
  resolveRequestId,
  type OrderLab,
  type Principal,
  type Role,
} from '@nbb/shared';
import { collectBody, parseJsonBody } from './body.js';
import { respond, respondWithProblem, type JsonReply } from './respond.js';

/** Who may call a route: anyone, any authenticated user, or one role only. */
export type Access = 'public' | 'authenticated' | Role;

export interface RouteOptions {
  access?: Access;
  /** Query keys to capture (unknown parameters are ignored by the contract). */
  query?: readonly string[];
  /** Route expects a JSON body (415 / 413 / malformed-json handling). */
  jsonBody?: boolean;
}

/** Everything a handler may use. Captured synchronously: uWS' HttpRequest is only valid during the callback. */
export interface RequestContext {
  readonly params: Readonly<Record<string, string>>;
  readonly query: Readonly<Record<string, string>>;
  readonly principal: Principal | undefined;
  readonly body: unknown;
}

export type Handler = (ctx: RequestContext) => JsonReply;

/** Principal of an authenticated route (the router has already rejected anonymous callers). */
export function principalOf(ctx: RequestContext): Principal {
  if (ctx.principal === undefined) throw Errors.missingToken();
  return ctx.principal;
}

/**
 * Thin routing layer over uWS: request id, authentication and role checks, JSON body handling and
 * central error mapping, applied in the contract's precedence order
 * (route → 401 → 403 → 415 → 413 → malformed JSON → handler validation → business rules).
 */
export class Router {
  readonly #app: TemplatedApp;
  readonly #service: OrderLab;

  constructor(app: TemplatedApp, service: OrderLab) {
    this.#app = app;
    this.#service = service;
  }

  get(pattern: string, options: RouteOptions, handler: Handler): this {
    this.#app.get(pattern, this.#route(pattern, options, handler));
    return this;
  }

  post(pattern: string, options: RouteOptions, handler: Handler): this {
    this.#app.post(pattern, this.#route(pattern, options, handler));
    return this;
  }

  /**
   * Unknown paths and unsupported methods on known paths → 404 problem. A wildcard has the lowest
   * priority in the uWS router, so it only receives requests no method route matched.
   */
  notFound(): this {
    this.#app.any('/*', (res, req) => {
      respondWithProblem(res, requestIdOf(req), Errors.routeNotFound(), req.getMethod() === 'head');
    });
    return this;
  }

  #route(pattern: string, options: RouteOptions, handler: Handler): (res: HttpResponse, req: HttpRequest) => void {
    const paramNames = parameterNames(pattern);
    const queryKeys = options.query ?? [];
    const access = options.access ?? 'public';
    const jsonBody = options.jsonBody ?? false;

    return (res, req) => {
      const requestId = requestIdOf(req);
      const authorization = access === 'public' ? '' : req.getHeader('authorization');
      const contentType = jsonBody ? req.getHeader('content-type') : '';
      const params = readParams(req, paramNames);
      const query = readQuery(req, queryKeys);

      if (!jsonBody) {
        respond(res, requestId, () =>
          handler({ params, query, principal: this.#authorize(authorization, access), body: undefined }),
        );
        return;
      }

      // Authentication, role and content type are decided before a single body byte is read.
      let principal: Principal | undefined;
      try {
        principal = this.#authorize(authorization, access);
        if (!isJsonContentType(contentType)) throw Errors.unsupportedMediaType();
      } catch (error) {
        respondWithProblem(res, requestId, error);
        return;
      }
      collectBody(res, (raw) => {
        respond(res, requestId, () => handler({ params, query, principal, body: parseJsonBody(raw) }));
      });
    };
  }

  #authorize(authorization: string, access: Access): Principal | undefined {
    if (access === 'public') return undefined;
    const principal = this.#service.authenticate(authorization);
    if (access !== 'authenticated' && principal.role !== access) throw Errors.forbidden();
    return principal;
  }
}

function requestIdOf(req: HttpRequest): string {
  return resolveRequestId(req.getHeader(REQUEST_ID_HEADER));
}

/** `/orders/:id` → ['id']; values are read by index, which is what uWS stores. */
function parameterNames(pattern: string): string[] {
  return pattern
    .split('/')
    .filter((segment) => segment.startsWith(':'))
    .map((segment) => segment.slice(1));
}

/** uWS hands out raw (still percent-encoded) path segments. */
function readParams(req: HttpRequest, names: readonly string[]): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [index, name] of names.entries()) {
    const value = req.getParameter(index) ?? '';
    params[name] = value.includes('%') ? decodeSegment(value) : value;
  }
  return params;
}

function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value; // malformed escape: left as-is, path validation rejects it
  }
}

/** `getQuery(key)` returns the decoded first value (`+` → space) or undefined when the key is absent. */
function readQuery(req: HttpRequest, keys: readonly string[]): Record<string, string> {
  const query: Record<string, string> = {};
  for (const key of keys) {
    const value = req.getQuery(key);
    if (value !== undefined) query[key] = value;
  }
  return query;
}
