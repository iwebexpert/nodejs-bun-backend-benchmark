# backend-nestjs-fastify — Order Lab on NestJS 12 + Fastify adapter

NestJS 12 with `@nestjs/platform-fastify` (Fastify 5, `node:http` server; on Bun through its `node:http`
compatibility layer). The application itself lives in [`../nestjs-app`](../nestjs-app/README.md) and is
identical for the three NestJS backends; this package only contributes `src/main.ts`.

## Structure

```
src/main.ts                    FastifyAdapter bootstrap: body limit, content-type parsers, Fastify error mapping
../nestjs-app/src/             shared Nest application (modules, controllers, guards, pipe, interceptors, filter, middleware)
dist/backend-nestjs-fastify/src/main.js   entry (tsc output; nestjs-app compiles to dist/nestjs-app/src)
```

## Framework features used

Shared (see `nestjs-app`): feature modules, controllers, `OrderLab` factory provider, `AuthGuard` +
`RolesGuard` (`Reflector.createDecorator` roles, `@Auth()` composition), `@CurrentPrincipal()` param
decorator, Nest 12 `@Param/@Query/@Body({ schema })` + global `SchemaValidationPipe` (shared `validate`),
interceptors for 415 and `Location`, global `@Catch()` filter writing problems via `HttpAdapterHost`,
`RequestIdMiddleware`, shutdown hooks + `BeforeApplicationShutdown` deadline.

Adapter-specific (`main.ts`):
- `new FastifyAdapter({ bodyLimit: 65536 })`, `NestFactory.create(…, { bodyParser: false, logger: ['error', 'fatal'] })`
  (`bodyParser: false` skips Nest's own JSON/urlencoded parser registration; Fastify's built-in JSON
  parser — `secure-json-parse`, limited by `bodyLimit` — stays).
- Content-type parsers: `removeContentTypeParser('text/plain')` and a catch-all `'*'` parser that leaves
  the body unread, so only `application/json` bodies are read before the guards; any other media type
  gets 415 from the interceptor after the guards (without it Fastify answers 415 before authentication).
- `mapAdapterError`: Fastify error `code` (`FST_ERR_CTP_INVALID_JSON_BODY`, `FST_ERR_CTP_EMPTY_JSON_BODY`
  → malformed-json, `FST_ERR_CTP_BODY_TOO_LARGE` → 413). Nest's `FastifyAdapter.mapException` hands these
  to the filter as `HttpException` with the `FastifyError` as `cause`.
- Nest middleware runs through `@fastify/middie` inside the adapter's `onRequest` hook (before body
  parsing), so every response including body errors and 404s carries `x-request-id` from the middleware.
- No `x-powered-by`/`etag` by default; Fastify's own logger is off by default.

## Versions

`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-fastify` 12.6.3; Fastify 5.12.8 (find-my-way
9.10.2, `@fastify/middie` 9.3.9); `reflect-metadata` 0.2.2; `rxjs` 7.8.2; TypeScript 7.0.2; Zod 4.6.7
(via `@nbb/shared`).

## Runtimes

| Target | Contract | Graceful shutdown |
|---|---|---|
| native Node.js 24.22.3 | 74/74 | SIGTERM/SIGINT → exit 0 (≈ 0.02 s; 3.0 s with a half-sent request open) |
| native Bun 1.4.5 | 74/74 | same |
| Docker `node24` | 74/74 | `docker stop` → exit 0 |
| Docker `node26` | 74/74 | `docker stop` → exit 0 |
| Docker `bun` | 74/74 | `docker stop` → exit 0 |

NestJS does not officially support Bun; no failure was observed (startup, DI, middie middleware,
guards, pipes, interceptors, filter, shutdown). Smoke (`mixed`, 3 s): 0 errors on Node 24 and Bun.

## Run

```bash
node_modules/.bin/tsc -p backend-nestjs-fastify
(cd backend-nestjs-fastify && PORT=3000 NODE_ENV=production node dist/backend-nestjs-fastify/src/main.js)   # or: bun …
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-nestjs-fastify \
  --build-arg ENTRY=dist/backend-nestjs-fastify/src/main.js --target node24 -t nbb/nestjs-fastify:node24 .
```

## Deviations and limitations

- **Body parsing precedes guards** (Fastify parses before the route handler, where Nest runs guards):
  an unauthenticated or wrong-role request with `Content-Type: application/json` and a malformed body →
  400 `malformed-json`, with a body > 64 KiB → 413, instead of 401/403. All contract tests pass.
- Untested edge cases (Fastify behaviour, kept): the `charset` parameter is ignored (parsed as UTF-8);
  a `__proto__`/`constructor.prototype` key → 400 `malformed-json`; `/products/1/` → 404 (Fastify's
  `ignoreTrailingSlash: false`); `HEAD` is answered by `GET` routes.
- **Router-level rejections bypass Nest**: a request target Fastify's router cannot decode
  (`/products/%FF`, `FST_ERR_BAD_URL`) or a path parameter longer than `maxParamLength` (100, e.g. a
  150-digit id, `FST_ERR_MAX_PARAM_LENGTH`) is answered before Nest's pipeline. `main.ts` passes Fastify's
  `frameworkErrors` option so that these become the contract's 404 `not-found` problem with `x-request-id`
  (contract §1, fixed centrally after implementation; now tested).
- `SERVER_TIMEOUTS` are set on the `node:http` server (the same properties Fastify's `keepAliveTimeout`/
  `requestTimeout` options set; Bun accepts them, enforcement there not verified).

## Worth investigating in the final measurements

- **Nest on Fastify vs. plain Fastify.** Every request runs Nest's single `onRequest` hook plus
  `@fastify/middie` path matching for the one Nest middleware, then Nest's handler pipeline (guards,
  pipes as `async` steps, RxJS interceptors on `POST /orders`) inside Fastify's route handler; Nest uses
  no Fastify schemas/serializers (JSON via `JSON.stringify` in `reply.send`).
- **Middleware cost.** The request-id middleware is the only Nest middleware; on Fastify it costs a
  middie dispatch per request, on the other adapters a router layer.
- **Same app, three adapters.** With `backend-nestjs-express` and `backend-nestjs-node` the application
  is byte-identical; differences isolate routing, body parsing and the reply path of each adapter.
