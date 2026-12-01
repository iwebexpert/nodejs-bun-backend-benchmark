import type { IncomingMessage, ServerResponse } from 'node:http';
import { Injectable, type NestMiddleware } from '@nestjs/common';
import { REQUEST_ID_HEADER } from '@nbb/shared';
import { requestIdOf } from './request-id.js';

/**
 * Sets `x-request-id` on every response. Middleware receives Node.js-compatible request/response
 * objects on all three adapters (Express' extend them, Fastify passes the raw ones, NodeAdapter its own subclasses).
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware<IncomingMessage, ServerResponse> {
  use(request: IncomingMessage, response: ServerResponse, next: () => void): void {
    response.setHeader(REQUEST_ID_HEADER, requestIdOf(request.headers));
    next();
  }
}
