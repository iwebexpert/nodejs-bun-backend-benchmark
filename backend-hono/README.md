# backend-hono — Order Lab on Hono 4

Hono 4.13.23. Hono is built on the Fetch API, so one dist runs on two server layers: `Bun.serve` on Bun,
and `@hono/node-server` (which adapts `node:http` to the Fetch API) on Node.js.

## Structure

```
src/server.ts                settings, OrderLab, createApp, runtime selection (process.versions.bun), graceful shutdown
src/runtime/bun.ts           Bun.serve({ fetch: app.fetch, hostname, port, idleTimeout })
src/runtime/node.ts          serve() from @hono/node-server with node:http timeouts in serverOptions
src/runtime/types.ts         Listen / RunningServer signature shared by both runtime modules
src/app.ts                   typed Hono<AppEnv> app: global request-id middleware, /health, /me, app.route() mounts, notFound, onError
src/env.ts                   AppEnv: { Variables: { principal: Principal } }
src/routes/*.ts              one Hono sub-app per resource (auth, products, orders, admin), mounted with app.route()
src/validators.ts            hono/validator validators (param, query, json) that call the shared validate()
src/middleware/auth.ts       authenticate(service) → c.set('principal'), requireRole(role)  (createMiddleware)
src/middleware/json-body.ts  requireJson (415) and limitBody (hono/body-limit, 64 KiB → 413)
src/middleware/errors.ts     onError / notFound → RFC 9457 problems via toProblemResponse
src/middleware/request-id.ts x-request-id via the shared resolveRequestId
```

The route definitions show the contract precedence as middleware order, for example
`POST /orders`: `authenticate → requireRole('customer') → requireJson → limitBody → createOrderBody → handler`.

## Framework features used

- **Typed app and context variables**: `new Hono<AppEnv>()`, `c.set/c.get('principal')`.
- **Sub-apps**: one `Hono` instance per resource, mounted with `app.route(prefix, subApp)`. Hono copies the routes into
  the parent router, so the default SmartRouter (RegExpRouter) handles everything and the parent's `notFound`/`onError` apply.
- **Middleware** from `createMiddleware` (`hono/factory`). The request id middleware is global (`app.use`). Auth, role and body
  middleware are attached to individual routes, so that unknown paths and methods under `/orders` still return 404, not 401.
- **Validation**: `validator(target, fn)` from `hono/validator` for `param`, `query` and `json`. The function is the shared
  `validate(schema, value, location)`, which throws the contract's 400 problem (Zod issue `code`, path, location). Handlers
  read typed values with `c.req.valid(target)`. No adapter (`@hono/zod-validator`) is used: its error output would have to
  be mapped back to the contract and would gain nothing.
- **Body limit**: `bodyLimit` from `hono/body-limit` (checks Content-Length, or counts a chunked body as it streams),
  with a custom `onError` that throws `Errors.payloadTooLarge()`.
- **Error handling**: `app.onError` maps every error to a problem response (`c.json(body, status, headers)`). Errors that
  are not `AppError` are logged with `console.error` and become 500. `app.notFound` returns the 404 problem.
- **Responses**: `c.json(data, status?, headers?)` (default `JSON.stringify`). `POST /orders` returns
  `c.json(order, 201, { location })`. Hono adds no `x-powered-by` and no `ETag` (there is no etag middleware).
- **Server**: on Bun, `Bun.serve({ fetch: app.fetch })`, which is the documented Hono-on-Bun pattern. On Node.js, `serve()`
  from `@hono/node-server` with its defaults: lightweight `Request`/`Response` globals (`overrideGlobalObjects`) and
  `autoCleanupIncoming`.

## Versions

| Package | Version |
|---|---|
| hono | 4.13.23 |
| @hono/node-server | 2.1.11 (loaded only on Node.js) |
| @types/bun (dev) | 1.4.5 |
| @nbb/shared → zod | 4.6.7 |
| TypeScript (root) | 7.0.2 |

## Runtimes

Verified with the 71-test contract suite against a freshly started server each time:

| Target | Server layer | Contract | Smoke (mixed, 3 s) | SIGTERM |
|---|---|---|---|---|
| native Node.js 24.22.3 | @hono/node-server (node:http) | 74/74 | 0 errors | exit 0 in about 20 ms (idle keep-alive connection open) |
| native Bun 1.4.5 | Bun.serve | 74/74 | 0 errors | exit 0 in about 20 ms (idle keep-alive connection open) |
| Docker node24 (24.22.3) | @hono/node-server | 74/74 | 0 errors | `docker stop` exit 0 |
| Docker node26 (26.13.1) | @hono/node-server | 74/74 | 0 errors | `docker stop` exit 0 |
| Docker bun (1.4.5) | Bun.serve | 74/74 | 0 errors | `docker stop` exit 0 |

## Run

```bash
node_modules/.bin/tsc -p backend-hono                       # from the repo root
(cd backend-hono && PORT=3000 NODE_ENV=production node dist/server.js)
(cd backend-hono && PORT=3000 NODE_ENV=production bun dist/server.js)
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-hono --target node24 -t nbb/hono:node24 .
```

## Deviations and limitations

- **Request id**: this is a custom middleware. The built-in `hono/request-id` middleware accepts `[\w\-=]` up to 255
  characters. It would replace a valid id that contains `.` and would echo `=`, so it does not match the contract's
  `^[A-Za-z0-9._-]{1,64}$`.
- **415 before parsing**: Hono's `json` validator does not parse a body whose content type is not JSON and passes `{}`
  to the validation function instead. It also accepts `application/*+json`. The explicit `requireJson` middleware
  therefore runs first.
- **Malformed JSON**: Hono's `json` validator throws `HTTPException(400)` when the body cannot be parsed. `onError` maps
  `HTTPException` 400 to the `malformed-json` problem. This is the only place that throws a 400 HTTPException here,
  because 415 and 413 are rejected before the validator runs.
- **Timeouts**: on Node.js, `keepAliveTimeout` 65 s, `headersTimeout` 66 s and `requestTimeout` 120 s are passed as
  `node:http` `serverOptions`. `Bun.serve` has only one inactivity timeout: `idleTimeout` is set to 65 s (the maximum is
  255 s). Headers and request timeouts cannot be configured on Bun.
- **Shutdown**: Node.js uses `server.close()`, which also closes idle keep-alive connections since Node.js 19. Bun uses
  `server.stop()`, which closes idle connections immediately and active ones after their response. Both exit 0, and a 3 s
  fallback timer also exits 0.
- **Unspecified behaviour**: HEAD is answered by Hono as GET without a body. Repeated query keys become arrays, so for
  example `limit=1&limit=2` gives 400 `invalid_type`.

## Worth investigating in the final measurements

- **Adapter layer on Node.js**: on Node.js every request crosses `@hono/node-server`. It turns IncomingMessage into a
  lazy Fetch `Request` and the returned `Response` back into ServerResponse writes. On Bun, `Bun.serve` calls `app.fetch`
  directly. The Node-vs-Bun gap may therefore be larger for Hono than for frameworks built on `node:http`.
- **Always-async dispatch**: the global request-id middleware means every route has at least two handlers. Hono then
  always uses `compose` (async) instead of its single-handler fast path, and `app.fetch` always returns a Promise.
  As a result, @hono/node-server's synchronous "immediate response" path is never taken.
- **Body path**: on Node.js, `c.req.json()` reads the body through a Web `ReadableStream` built from the IncomingMessage.
  On Bun, the body is native. This is relevant for `orders-write`. A chunked body below the limit is buffered by
  `bodyLimit` and the request is re-created, while a body with Content-Length is not touched by `bodyLimit`.
- **Query validation input**: the `query` validator builds its input from `c.req.queries()` (every parameter as an
  array, then flattened). This may be visible in the `catalog` scenario.
- **Error paths**: errors are thrown and handled by `onError` within the same `compose` chain, with no deferral. Compare
  the latency of the 4xx shares in `mixed` with Express, which defers via `setImmediate` when leaving a router.
