# backend-fastify — Order Lab on Fastify 5

Fastify 5.12.8 on its own `node:http` server; on Bun it runs through Bun's `node:http` compatibility layer.
Business logic is the shared `OrderLab` service. Validation uses the shared Zod schemas, plugged into Fastify's route `schema`.

## Structure

```
src/server.ts            entry: build app, listen, ready line, graceful shutdown (app.close)
src/app.ts               Fastify options (bodyLimit, timeouts, genReqId, frameworkErrors), decorators,
                         validator compiler, error/404 handlers, request-id hook, plugin registration
src/validation.ts        validator compiler (shared `validate`) + Zod type provider
src/errors.ts            Fastify error codes → contract problems; error, not-found and framework-error handlers
src/hooks/auth.ts        onRequest hooks: authenticate (→ request.principal), requireRole(role)
src/hooks/json-body.ts   plugin-scoped JSON parser; preParsing content-type guard (415)
src/routes/*.ts          one encapsulated plugin per resource, registered with its prefix
src/fastify.d.ts         declaration merging for `fastify.orderLab` and `request.principal`
```

## Framework features used

- **Encapsulated route plugins** with prefixes (`/auth`, `/me`, `/products`, `/orders`, `/admin`; `/health` without one).
- **Decorators**: `decorate('orderLab', service)` provides the service to the plugins. `decorateRequest('principal', null)` declares the authenticated principal on the request.
- **Request id**: `genReqId` echoes a well-formed `x-request-id` or generates a UUID (`requestIdHeader: false`, so every id goes through `genReqId`). A global `onRequest` hook sets `reply.header('x-request-id', request.id)`.
- **Route-level `onRequest` hooks** for authentication and role checks. They are callback style, with no promise per request. Fastify's lifecycle is onRequest → preParsing → content-type parsing → preValidation → validation → handler, so 401/403 come before any body error.
- **Content-type parsers, encapsulated**:
  - The root context removes all parsers (`removeAllContentTypeParsers`). Only the `/auth` and `/orders` plugins register Fastify's default JSON parser again (`getDefaultJsonParser`, secure-json-parse).
  - Without this, Fastify would parse JSON bodies sent to unknown routes. The 404 context runs the full lifecycle, so the client would get 400/413 instead of 404.
  - `bodyLimit: 65536` is set server-wide and inherited by the JSON parser.
- **Route-level `preParsing` hook** `requireJsonContentType` (shared `isJsonContentType`). Fastify only negotiates the content type when a body is present. The contract wants 415 for any request whose content type is missing or not JSON, including requests with no body.
- **Fastify error mapping** (`setErrorHandler`): `FST_ERR_CTP_INVALID_MEDIA_TYPE` → 415, `FST_ERR_CTP_BODY_TOO_LARGE` → 413, `FST_ERR_CTP_INVALID_JSON_BODY` / `FST_ERR_CTP_EMPTY_JSON_BODY` / `FST_ERR_CTP_INVALID_CONTENT_LENGTH` → 400 `malformed-json`. `AppError`s pass through `toProblemResponse`. Anything else becomes 500 and is logged with `console.error`.
- `setNotFoundHandler` sends the 404 problem for unknown routes and unsupported methods.
- `frameworkErrors` turns router failures (`FST_ERR_BAD_URL`, `FST_ERR_MAX_PARAM_LENGTH`) into a 404 problem with a request id. Fastify's raw default would be a 400/414 without one.
- **Validation**:
  - `setValidatorCompiler` maps `params`/`querystring`/`body` to the `path`/`query`/`body` locations of the shared `validate`. It returns `{ value }` (the Zod output replaces the request part) or `{ error: AppError }`, which Fastify forwards unchanged to the error handler.
  - A small **type provider** (`ZodTypeProvider`) types `request.params/query/body` as the schema output.
- **Handlers** are synchronous and return the payload. Fastify sends non-promise return values directly, with default `JSON.stringify` serialization.
- **No response schemas** (no fast-json-stringify) in this main track.
- Logger off. No `x-powered-by` and no ETag (Fastify adds neither).

## Versions

fastify 5.12.8 (find-my-way 9.10.2, avvio 9.3.1, secure-json-parse 4.1.1, fast-querystring 1.1.2), @nbb/shared (zod 4.6.7), TypeScript 7.0.2.
Runtimes: Node.js 24.22.3, Node.js 26.13.1, Bun 1.4.5.

## Runtimes

| Target | Contract | Smoke (mixed, 3 s) | SIGTERM |
|---|---|---|---|
| native Node 24.22.3 | 74/74 | 0 errors | exit 0 after ≈ 90 ms (idle keep-alive connection open) |
| native Bun 1.4.5 | 74/74 | 0 errors | exit 0 after ≈ 90 ms (idle keep-alive connection open) |
| Docker node24 | 74/74 | 0 errors | `docker stop` exit code 0 |
| Docker node26 | 74/74 | 0 errors | `docker stop` exit code 0 |
| Docker bun | 74/74 | 0 errors | `docker stop` exit code 0 |

On Bun, Fastify runs unchanged through `node:http`. Body limits (both the Content-Length and chunked paths), parser errors, `closeIdleConnections` and the timeout properties work. The timeout properties read back as set; whether Bun enforces them was not verified.

## Run

```bash
node_modules/.bin/tsc -p backend-fastify            # from the repo root
cd backend-fastify && PORT=3000 NODE_ENV=production node dist/server.js   # or: bun dist/server.js
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-fastify --target node24 -t nbb/fastify:node24 .
```

## Deviations and limitations

None of these are covered by the contract tests.

- **Validation order.** Fastify validates `params → body → querystring`, while the contract says path → query → body. No route declares both a query and a body schema, so the order you can observe matches the contract.
- **Empty JSON body** (`Content-Type: application/json`, no bytes) returns 400 `malformed-json` (`FST_ERR_CTP_EMPTY_JSON_BODY`), as the contract requires (contract §1, fixed centrally after implementation).
- **Prototype poisoning.** A JSON body with `__proto__` or `constructor.prototype` keys returns 400 `malformed-json`. This is Fastify's default `onProtoPoisoning/onConstructorPoisoning: 'error'`, kept on purpose.
- **Router failures** return 404 `not-found`. This covers a path that cannot be percent-decoded and a path parameter longer than 100 characters (find-my-way `maxParamLength`, default kept). A strict reading of the contract would give 400 `path:id` for an over-long id.
- **Connection close after parse errors.** After a body parse error (413, malformed or empty JSON), Fastify sets `Connection: close` because the client may still be sending. The `mixed` scenario has no such requests: its invalid order is a schema error.
- **HEAD and OPTIONS.** `exposeHeadRoutes` is on (the default), so every GET route also answers HEAD; hooks run, so `HEAD /me` needs a token. OPTIONS gets a 404.
- **Trailing slashes.** Prefixed `/` routes also match with a trailing slash (`/products/`, `/orders/`, `/me/`), but `/health/` gets a 404. The contract leaves this unspecified.
- **Responses without the contract format.** While the server is shutting down (`return503OnClosing`), requests on connections that are still open get Fastify's raw 503 JSON. Malformed HTTP gets the default `clientErrorHandler` 400. Neither carries `x-request-id`.
- **Timeouts.** `keepAliveTimeout` and `requestTimeout` are Fastify options. `headersTimeout` has no Fastify option, so it is passed to `node:http` `createServer` through the `http` option.

## Worth investigating in the final measurements

- **Response schemas.** Fastify's fast-json-stringify serializer is deliberately not used here. A separate variant with response schemas would isolate what Fastify's headline feature contributes.
- **Bun through `node:http`.** On Bun, Fastify wraps Bun's `IncomingMessage`/`ServerResponse` emulation. Compare it with Express on Bun (same layer) and with `Bun.serve`-native frameworks.
- **Lifecycle cost per request.** Every request runs at least the global request-id hook, and authenticated routes add one or two callback hooks.
  - POST requests also add the preParsing guard, an `AsyncResource` per parsed body (content-type parser) and secure-json-parse's poisoning scan.
  - The `AsyncResource` cost depends on each runtime's `async_hooks` implementation.
- **Error paths.** 404s go through a second find-my-way lookup (the 404 router) and the full lifecycle. Validation failures construct and throw an `AppError` inside the validator compiler, the same work as in the other backends.
- **Connection churn.** Under error-heavy load, the `Connection: close` after body parse errors forces reconnects. This matters for 413 or malformed-JSON traffic, not for the current `mixed` scenario.
