import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter, type NestExpressApplication } from '@nestjs/platform-express';
import { API, Errors, type AppError } from '@nbb/shared';
import { AppModule } from '../../nestjs-app/src/app.module.js';
import { serve } from '../../nestjs-app/src/serve.js';

/** body-parser errors (the `cause` of the HttpException Nest maps them to), by their `type`. */
const BODY_PARSER_ERRORS = new Map<unknown, () => AppError>([
  ['entity.parse.failed', Errors.malformedJson],
  ['entity.too.large', Errors.payloadTooLarge],
  ['encoding.unsupported', Errors.unsupportedMediaType],
  ['charset.unsupported', Errors.unsupportedMediaType],
]);

const app = await NestFactory.create<NestExpressApplication>(
  AppModule.forRoot({
    mapAdapterError: (cause) => BODY_PARSER_ERRORS.get((cause as { type?: unknown } | undefined)?.type)?.(),
  }),
  new ExpressAdapter(),
  { bodyParser: false, logger: ['error', 'fatal'] },
);
// Contract: no framework fingerprint, no ETag (Express adds both by default).
app.disable('x-powered-by');
app.set('etag', false);
// Only application/json bodies are read; any other media type stays unread and gets 415 after the guards.
// `strict: false` lets JSON primitives reach schema validation (400 validation-error).
app.useBodyParser('json', { limit: API.bodyLimitBytes, strict: false });

await serve(app, 'nestjs-express');
