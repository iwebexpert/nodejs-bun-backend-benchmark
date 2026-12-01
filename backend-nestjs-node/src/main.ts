import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NodeAdapter, type NestNodeApplication } from '@nestjs/platform-node';
import { API, Errors, type AppError } from '@nbb/shared';
import { AppModule } from '../../nestjs-app/src/app.module.js';
import { serve } from '../../nestjs-app/src/serve.js';

/** Errors of the NodeAdapter's body parser (the `cause` of the HttpException Nest maps them to), by their body-parser-compatible `type`. */
const BODY_PARSER_ERRORS = new Map<unknown, () => AppError>([
  ['entity.parse.failed', Errors.malformedJson],
  ['entity.too.large', Errors.payloadTooLarge],
  ['encoding.unsupported', Errors.unsupportedMediaType],
  ['charset.unsupported', Errors.unsupportedMediaType],
]);

const app = await NestFactory.create<NestNodeApplication>(
  AppModule.forRoot({
    mapAdapterError: (cause) => BODY_PARSER_ERRORS.get((cause as { type?: unknown } | undefined)?.type)?.(),
  }),
  new NodeAdapter(),
  { bodyParser: false, logger: ['error', 'fatal'] },
);
// Only application/json bodies are read; any other media type stays unread and gets 415 after the guards.
// `strict: false` lets JSON primitives reach schema validation (400 validation-error).
app.useBodyParser('json', { limit: API.bodyLimitBytes, strict: false });

await serve(app, 'nestjs-node');
