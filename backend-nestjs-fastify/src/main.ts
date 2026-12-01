import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { API, Errors, REQUEST_ID_HEADER, resolveRequestId, toProblemResponse, type AppError } from '@nbb/shared';
import { AppModule } from '../../nestjs-app/src/app.module.js';
import { serve } from '../../nestjs-app/src/serve.js';

/** Fastify content-type parser errors (the `cause` of the HttpException Nest maps them to), by their `code`. */
const BODY_PARSER_ERRORS = new Map<unknown, () => AppError>([
  ['FST_ERR_CTP_INVALID_JSON_BODY', Errors.malformedJson],
  ['FST_ERR_CTP_EMPTY_JSON_BODY', Errors.malformedJson],
  ['FST_ERR_CTP_BODY_TOO_LARGE', Errors.payloadTooLarge],
]);

/** Minimal structural views of Fastify's request/reply (fastify is a dependency of the adapter, not of this package). */
interface RawRequest {
  headers: Record<string, string | string[] | undefined>;
}
interface RawReply {
  code(status: number): RawReply;
  headers(values: Record<string, string>): RawReply;
  send(body: unknown): unknown;
}

/**
 * Router-level rejections (undecodable URL, path parameter > 100 chars) are answered by Fastify before
 * Nest's pipeline (and its exception filter) runs: answer them as the contract's 404 problem here.
 */
function frameworkErrors(_error: unknown, request: RawRequest, reply: RawReply): void {
  const { status, headers, body } = toProblemResponse(Errors.routeNotFound());
  const incoming = request.headers[REQUEST_ID_HEADER];
  reply
    .code(status)
    .headers({ ...headers, [REQUEST_ID_HEADER]: resolveRequestId(typeof incoming === 'string' ? incoming : undefined) })
    .send(body);
}

const app = await NestFactory.create<NestFastifyApplication>(
  AppModule.forRoot({
    mapAdapterError: (cause) => BODY_PARSER_ERRORS.get((cause as { code?: unknown } | undefined)?.code)?.(),
  }),
  // Cast: Fastify's handler type is generic over route types the structural view above cannot express.
  new FastifyAdapter({ bodyLimit: API.bodyLimitBytes, frameworkErrors: frameworkErrors as never }),
  { bodyParser: false, logger: ['error', 'fatal'] },
);
// Only application/json bodies are read (Fastify's own JSON parser, limited by `bodyLimit`); any other
// media type stays unread here and gets 415 after the guards, as with the Express and Node adapters.
const fastify = app.getHttpAdapter().getInstance();
fastify.removeContentTypeParser('text/plain');
fastify.addContentTypeParser('*', (_request, _payload, done) => done(null));

await serve(app, 'nestjs-fastify');
