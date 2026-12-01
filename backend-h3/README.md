# backend-h3 — Order Lab on h3 v2

h3 2.0.8 on srvx 1.0.8. One `dist` serves Node.js (`node:http` via the srvx Node adapter) and Bun
(`Bun.serve` via the srvx Bun adapter). The adapter is picked by h3's package `exports` conditions
(`node` / `bun`), so the entry file does not branch per runtime.

## Structure

```
src/server.ts                h3 serve() (srvx): per-runtime timeouts, ready line, graceful shutdown
src/app.ts                   H3 app config (silent, allowMalformedURL, onError hook), global request-id
                             middleware, /health, /me, nested apps mounted per resource
src/routes/*.ts              one nested H3 app per resource (auth, products, orders, admin)
src/middleware/request-id.ts global middleware: x-request-id → event.context + event.res.headers
src/middleware/auth.ts       route middleware authenticate(service) → event.context.principal, requireRole(role)
src/middleware/json-body.ts  415 check + h3 bodyLimit(64 KiB) as route middleware; malformed-JSON mapping
src/middleware/errors.ts     global onError hook: HTTPError / AppError → RFC 9457 problem
src/validation.ts            onError options for h3's Standard Schema validation helpers
src/context.d.ts             H3EventContext augmentation (requestId, principal)
```

## Framework features used

- **`new H3(config)`** with rou3 routing; `.get/.post` with the **route `middleware` option** for
  authentication, role checks and body handling, so unknown paths and methods answer 404 before
  any authentication (h3 has no 405).
- **Nested apps**: one `H3` per resource, attached with `app.mount('/orders', …)`. `mount` copies the
  routes and their middleware into the parent router (no per-request nesting).
- **Global middleware** (`app.use`, `defineMiddleware`) for the request id; **`event.context`**
  (typed by module augmentation) carries the request id and the principal.
- **Global `onError` hook**: h3 wraps every thrown non-HTTPError (here: `AppError`) in an `HTTPError`
  whose `cause` is the original; the hook maps it, h3's own 404 (no route) and 413 (`bodyLimit`) to
  the shared problem via `toProblemResponse`, prepares status/headers on `event.res` and returns the
  body, which h3 serializes like any handler result. The hook also sets `x-request-id`, because h3
  does not carry prepared headers into error responses by default.
- **Standard Schema validation helpers** with the shared Zod schemas: `getValidatedRouterParams`,
  `getValidatedQuery`, `readValidatedBody`. Their `onError` option throws the shared
  `Errors.validation(...)` built from the Zod issues (`location`, dot-joined `path`, Zod `code`,
  `message`), the same mapping as the shared `validate`. One request part per route, so the
  path → query → body order holds.
- **`bodyLimit(65 536)`** (srvx `limitRequestBody`): an honest `Content-Length` above the limit is
  rejected before the handler, chunked bodies are counted while read.
- Response handling: handlers return DTOs, h3 serializes them (`application/json;charset=UTF-8`);
  `POST /orders` sets `event.res.status = 201` and the `Location` header. h3 adds no
  `x-powered-by` and no `ETag`.
- **`serve(app, options)`** (srvx) with runtime-specific `node` / `bun` options and `server.close()`.

## Versions

| Package | Version |
|---|---|
| h3 | 2.0.8 |
| srvx (server layer, via h3) | 1.0.8 |
| rou3 (router, via h3) | 1.0.0 |
| zod (via `@nbb/shared`) | 4.6.7 |
| TypeScript | 7.0.2 |

## Runtimes

| Target | Contract (74 tests) | Smoke (`mixed`, 3 s) | SIGTERM |
|---|---|---|---|
| native Node.js 24.22.3 (documentation only) | 74/74 | 0 errors | exit 0 |
| native Bun 1.4.5 (documentation only) | 74/74 | 0 errors | exit 0 |
| Docker `node24` (Node.js 24.22.3) | 74/74 | 0 errors | exit 0 |
| Docker `node26` (Node.js 26.13.1) | 74/74 | 0 errors | exit 0 |
| Docker `bun` (Bun 1.4.5) | 74/74 | 0 errors | exit 0 |

Timeouts: Node.js gets `keepAliveTimeout` 65 s, `headersTimeout` 66 s, `requestTimeout` 120 s as
`http.createServer` options (srvx `node` option). Bun gets `idleTimeout: 65` (srvx `bun` option);
Bun.serve has no separate headers/request timeouts.

## Run

```bash
node_modules/.bin/tsc -p backend-h3
(cd backend-h3 && PORT=3000 NODE_ENV=production node dist/server.js)   # or: bun dist/server.js
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-h3 --target node24 -t nbb/h3:node24 .
```

## Deviations and limitations

- **`silent: true`**: h3 would otherwise `console.error` every non-HTTPError throw, i.e. every
  `AppError` (401/404/422 …). The `onError` hook logs only unexpected errors itself.
- **`allowMalformedURL: true`**: by default h3 rejects undecodable paths (`/products/%ZZ`) with its
  own 400 before routing, which is not a contract problem. With the option such paths are routed
  undecoded: 404 for unknown paths, 400 `validation-error` (`path:id`) for bad ids. Nothing decodes
  paths afterwards.
- **415 check** uses the shared `isJsonContentType`: h3's `requireContentType` answers a missing header
  with 400 and a malformed one with 422.
- **Malformed JSON**: `readValidatedBody` rejects unparsable JSON with a plain 400 `HTTPError`; a
  `.catch` at the call site maps exactly that case to `malformed-json`. An **empty** JSON body would be
  read as `undefined` by h3 (→ `validation-error`); the JSON-body middleware rejects `Content-Length: 0`
  as `malformed-json`, as the contract requires (contract §1, fixed centrally after implementation).
- **Graceful shutdown** uses an explicit SIGTERM/SIGINT handler around srvx `server.close()` with a
  3 s safety exit; srvx's built-in `gracefulShutdown` is disabled (it polls in 1 s steps and does not
  exit the process itself).
- HEAD is answered by GET routes (h3 default); not part of the contract.
- On Node.js the status line has an empty reason phrase (`HTTP/1.1 200 `): srvx writes the web
  `Response.statusText` (empty). Clients do not depend on it.

## Worth investigating in the final measurements

- **Web-API adaptation on Node.js**: srvx wraps `IncomingMessage` in a lazy `Request` (`NodeRequest`)
  and writes h3's `FastResponse` (`NodeResponse`) straight to `ServerResponse` without materialising a
  web `Response` for string bodies. Compare the Node.js overhead against Bun, where the same app runs
  on native `Request`/`Response` objects (plus srvx's per-request `Object.defineProperties`).
- **Body path under `bodyLimit`**: `assertBodySize` touches `request.body`, so on Node.js the body is
  read through `Readable.toWeb` plus a counting `ReadableStream` behind a `Proxy`, not srvx's buffered
  read. Visible in `orders-write` and `POST /auth/login`.
- **Async validation**: h3's validation helpers always `await` (even for synchronous Zod results),
  adding microtask turns to every validated request (`catalog`, `orders-read`, `orders-write`).
- **Error paths**: each thrown `AppError` and each unmatched route creates an additional `HTTPError`
  (with stack capture) before the `onError` hook runs a second response-preparation pass; about 10 %
  of the `mixed` scenario ends in an error response.
- **Header merging**: every JSON response merges h3's frozen JSON content-type headers with the
  prepared `x-request-id` into a new `Headers` object.
