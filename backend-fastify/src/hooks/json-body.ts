import type { FastifyInstance, preParsingHookHandler } from 'fastify';
import { Errors, isJsonContentType } from '@nbb/shared';

/**
 * Registers Fastify's default JSON parser (secure-json-parse, Fastify's default poisoning
 * protection) in the calling plugin's encapsulation context only. The root context has no
 * parsers, so requests to unknown routes are answered 404 without their body being parsed.
 * The parser inherits the server-wide `bodyLimit` (65 536 bytes).
 */
export function acceptJsonBodies(fastify: FastifyInstance): void {
  fastify.addContentTypeParser('application/json', { parseAs: 'string' }, fastify.getDefaultJsonParser('error', 'error'));
}

/**
 * Route-level preParsing hook (runs after the onRequest auth hooks, before body parsing).
 * Fastify negotiates the content type only when a body is present; the contract requires 415
 * for every request without an `application/json` content type, including bodyless ones.
 */
export const requireJsonContentType: preParsingHookHandler = (request, _reply, payload, done) => {
  if (isJsonContentType(request.headers['content-type'])) done(null, payload);
  else done(Errors.unsupportedMediaType());
};
