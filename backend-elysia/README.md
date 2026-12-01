# backend-elysia — Order Lab on Elysia 1.4

Elysia 1.4.32 with its native Bun adapter on Bun, and `@elysiajs/node` (srvx on `node:http`) on Node.js.
One compiled `dist` serves both; the runtime is detected at startup.

## Structure

```
src/server.ts                  runtime detection, listen, ready line, SIGTERM/SIGINT shutdown
src/runtime/bun.ts             Elysia's Bun adapter (Bun.serve + native routes), idleTimeout
src/runtime/node.ts            @elysiajs/node adapter, node:http timeouts, readiness, stop handle
src/app.ts                     root instance composing the plugins with .use()
src/plugins/request-id.ts      onRequest → set.headers['x-request-id']
src/plugins/problem-details.ts global onError → RFC 9457 problem (incl. router 404)
src/plugins/authentication.ts  `auth` macro (resolve): bearer token → typed `principal`, role check
src/plugins/json-body.ts       `jsonBody` macro: parse: 'none' + resolve (415 → 413 → malformed JSON)
src/routes/*.ts                one Elysia instance per resource (`prefix`), shared OrderLab service
```

Business logic, schemas and problem mapping come from `@nbb/shared`.

## Framework features used

- **Plugin instances** (`new Elysia({ name, prefix })`) composed with `.use()`; cross-cutting plugins
  are named, so Elysia deduplicates them when several route plugins use them.
- **`onRequest`** for the request id: it runs before routing, so the header is in `set.headers` for
  matched routes, router 404s and error responses alike.
- **Global `onError`**: `AppError` → its problem, Elysia's `NOT_FOUND` (unknown path *or* method;
  Elysia has no 405) → `not-found`, anything else → logged + 500. It returns a `Response`, because
  the Node adapter forces `content-type: application/json` on plain objects; Elysia merges
  `set.headers` into it on both adapters.
- **Macros with `resolve`** (Elysia's recommended auth pattern): `{ auth: true }` or
  `{ auth: 'customer' | 'admin' }`. Resolve hooks run only for matched routes, so the order is
  404 → 401 → 403, and `principal` is typed in the handler.
- **`parse: 'none'` + `resolve`** for JSON bodies (`{ jsonBody: true }`). Elysia's `parse` phase runs
  before `transform`/`derive`/`resolve`, so its built-in JSON parser would answer a malformed body
  with 400 before authentication. The macro turns the parser off and reads the body in a resolve that
  is registered after the `auth` resolve (macro hooks follow the order of the route options):
  content type → 415, declared `content-length` > 64 KiB → 413 without reading, otherwise
  `request.text()` (chunked bodies are counted while streaming) → `JSON.parse` → 400 `malformed-json`.
- **Validation**: the shared `validate(schema, input, location)` inside handlers, in the order path →
  query → body. Elysia's Standard Schema support (Zod 4 in route schemas) was evaluated and not used:
  1. Elysia validates route schemas (headers → params → query → body) *after* `parse`/`transform` but
     *before* `beforeHandle`/`resolve`. Keeping 401/403 before 400 would mean moving authentication into
     `derive` and turning the body checks into deferred errors in `parse`.
  2. Its `ValidationError` keeps only the first issue (`valueError`); `.all` runs the schema again and
     drops the Zod issue `code`. The contract's full `errors[]` would mean validating twice on every 400.
  3. The `ValidationError` constructor also serializes the rejected value into its message, even in production.
- **Responses**: handlers return plain objects (Elysia's default JSON serialization), `status(201, order)`
  plus `set.headers.location` for `POST /orders`.
- **Defaults kept**: AOT handler composition, lazy per-route compilation on first request
  (`precompile: false`), Bun native `routes` registration, `reusePort: true`, `strictPath: false`.
  No response schemas, no caching, no static responses (every route has a function handler).

## Versions

From `package.json` and `pnpm-lock.yaml`:

| Package | Version |
|---|---|
| elysia | 1.4.32 |
| @elysiajs/node | 1.4.5 (srvx 0.11.22, crossws 0.4.17) |
| @sinclair/typebox (Elysia peer) | 0.34.52 |
| Elysia's other deps | exact-mirror 0.2.9, memoirist 0.4.0, cookie 1.1.1, fast-decode-uri-component 1.0.1, file-type 22.3.0, openapi-types 12.1.3 |
| @types/bun (dev) | 1.4.5 |
| zod (via @nbb/shared) | 4.6.7 |
| TypeScript | 7.0.2 |

## Runtimes

| Target | Server | Contract | Graceful shutdown |
|---|---|---|---|
| Docker `bun` (Bun 1.4.5), primary | Bun.serve via Elysia Bun adapter | 74/74 | exit 0 |
| Docker `node24` (Node 24.22.3) | @elysiajs/node → srvx → node:http | 74/74 | exit 0 |
| Docker `node26` (Node 26.13.1) | @elysiajs/node → srvx → node:http | 74/74 | exit 0 |
| native Bun 1.4.5 (macOS) | Bun.serve | 74/74 | exit 0, ~10 ms |
| native Node 24.22.3 (macOS) | node:http | 74/74 | exit 0, ~10 ms |

Timeouts: on Node, `keepAliveTimeout` 65 s, `headersTimeout` 66 s and `requestTimeout` 120 s are passed
through srvx's `node` option to `http.createServer`. Bun.serve has no headers or request timeout;
`idleTimeout` is set to 65 s (Elysia's default is 30 s).

## Run

```bash
node_modules/.bin/tsc -p backend-elysia                       # from the repo root
(cd backend-elysia && PORT=3000 NODE_ENV=production bun dist/server.js)    # or: node dist/server.js
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-elysia --target bun -t nbb/elysia:bun .
```

## Deviations and limitations

- **`@elysiajs/node` 1.4.5 never assigns `app.server`**, so `app.stop()` throws "Elysia isn't running".
  The bootstrap keeps the server object handed to the `listen` callback and stops that instead (srvx
  `close()`). That callback fires before the socket is bound, so the ready line waits for srvx's `ready()`.
  srvx's own SIGINT/SIGTERM handler is disabled (`gracefulShutdown: false`) so shutdown is the same on both runtimes.
- Elysia's macro typings do not accept parser names, so `parse: 'none'` in the `jsonBody` macro has
  an `as never` cast. At runtime it is handled exactly like the documented route option.
- Bun's `maxRequestBodySize` stays at its default (128 MiB). A lower value would make Bun answer with its
  own non-contract 413 before Elysia runs.
- Error responses are `Response` objects that Elysia copies into a new `Response` to merge `set.headers`.
  On Node (srvx) the body then becomes a stream, so error responses are sent chunked rather than with
  `content-length`. Success responses carry `content-length`.
- Success `content-type` is `application/json;charset=utf-8` on Bun and `application/json` on Node.
- An empty body with `content-type: application/json` gets 400 `malformed-json` (plain `JSON.parse`),
  as the contract requires (contract §1, fixed centrally after implementation).
- No fingerprint headers: Bun sends `Date`/`Content-Length`; Node also sends `Connection`/`Keep-Alive`.

## Worth investigating in the final measurements

- **Bun request path**: Elysia registers its routes as Bun.serve native `routes` (matched natively),
  each calling an AOT-composed handler. Unknown routes and unsupported methods fall through to
  `app.fetch` and Elysia's JS router, which is a different path for the 404s in the mix.
- **Node request path**: node:http → srvx `NodeRequest` (lazy web `Request` facade) → Elysia's
  web-standard handler → srvx `FastResponse` → `ServerResponse`. The adapter layer is a likely
  difference between Elysia on Node and Node-native frameworks.
- **Error path cost**: every 4xx is a `Response` that is copied once more to merge headers, and on Node
  it is streamed (chunked). The mixed scenario has about 10 % error responses.
- **Sync vs async routes**: GET routes (including the sync `auth` resolve) compile to synchronous
  handlers; JSON-body routes are async (`request.text()`).
- **Header materialization**: routes using the `auth`/`jsonBody` macros access `headers`, so Elysia
  builds the full header record per request (Bun: `Headers.toJSON()`; Node: iterating entries).
- **First-request compilation**: handlers are composed lazily (`new Function`) on first use. Warm-up
  covers this; `startupMs` does not include it.
