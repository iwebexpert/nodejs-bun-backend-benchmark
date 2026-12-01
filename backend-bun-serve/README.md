# backend-bun-serve — Order Lab on native `Bun.serve`

The Bun baseline with no framework: `Bun.serve` routes plus a few small helper functions. It answers
"what does a framework cost on Bun?". Business logic, schemas, auth and the error model come from `@nbb/shared`.

## Structure

```
src/server.ts          entry: refuses to run outside Bun (process.versions.bun), then lazily imports main.js
src/main.ts            Bun.serve options (routes, 404 fallback, error safety net, idleTimeout, body cap), ready line, shutdown
src/routes.ts          the whole API as one route table: path → { GET | POST: handler }
src/http/respond.ts    handle(): request id + central error mapping; json(), created(), problem()
src/http/auth.ts       authenticate() (bearer → principal, 401), requireRole() (403)
src/http/request.ts    queryOf() (URLSearchParams), readJsonBody() (415 → 413 → malformed-json)
```

Each handler runs its steps in contract order: authenticate → role → body → validate (path → query →
body) → `OrderLab`. GET handlers are synchronous and return a `Response` directly. Only the two POST
handlers are `async`, because they read the body.

## Framework features used

- **`routes` with per-method handlers** (`'/products/:id': { GET }`): native uWS-based router, native
  decoding of `req.params`. Every route is a dynamic handler. There are no static `Response` routes (each
  response carries its own `x-request-id`) and no response caching.
- **`fetch` fallback**: Bun calls it for unknown paths *and* for unsupported methods on known paths, which
  gives the contract's 404 problem in both cases.
- **`error` callback**: a safety net only. `handle()` already maps every thrown or rejected error with
  `toProblemResponse`, because `error` cannot see the request and so cannot echo its request id.
- **`Response.json`** for every response. An explicit `content-type: application/problem+json` overrides
  its default. Success responses are `application/json;charset=utf-8`.
- **`development: false`** (plain 500s, independent of `NODE_ENV`), **`idleTimeout`**, **`maxRequestBodySize`**,
  **`server.stop()`** for graceful shutdown.
- Body: `req.text()` when `Content-Length` is present (checked against 64 KiB *before* reading). For
  chunked bodies, `for await` over `req.body` stops as soon as the byte count passes 64 KiB, and leaving the
  loop cancels the stream. Then `JSON.parse` runs, and a `SyntaxError` becomes `malformed-json`.

## Versions

| Component | Version |
|---|---|
| Bun runtime (native and `oven/bun:1.4.5-slim`) | 1.4.5 |
| `@types/bun` (dev, `bun-types`) | 1.4.5 |
| `@nbb/shared` (workspace) → `zod` | 4.6.7 |
| TypeScript | 7.0.2 |

## Runtimes

| Runtime | Native | Docker |
|---|---|---|
| Bun 1.4.5 | contract 74/74 | contract 74/74 (`nbb/bun-serve:bun`) |
| Node.js 24.22.3 | not supported: exits with code 1 and the message `backend-bun-serve requires the Bun runtime (it is built on Bun.serve); detected Node.js 24.22.3. Start it with: bun dist/server.js` | not built |
| Node.js 26.13.1 | — (Docker-only by policy) | not built (same `dist`, same exit) |

`Bun.serve` is a Bun API, so only the `bun` Docker target is built.

## Run

```bash
node_modules/.bin/tsc -p backend-bun-serve
(cd backend-bun-serve && PORT=3000 NODE_ENV=production bun dist/server.js)
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-bun-serve --target bun -t nbb/bun-serve:bun .
```

SIGTERM/SIGINT call `server.stop()` (no new connections, idle keep-alive connections closed at once,
in-flight requests finish) and exit with code 0, with a forced exit after 3 s. Measured: native exit within
~10 ms, `docker stop` ~0.13 s.

## Deviations and limitations

- **Timeouts.** Bun has a single per-connection inactivity timer (`idleTimeout`, seconds, max 255). It is set
  to 65 s (`SERVER_TIMEOUTS.keepAliveTimeoutMs`). There are no separate `headersTimeout` (66 s) or
  `requestTimeout` (120 s) settings. The idle timer is based on inactivity, not total duration. It also runs
  while headers arrive slowly and while a handler has not written yet, but each received byte resets it.
- **Body limit.** Bun's `maxRequestBodySize` would answer oversized bodies with its own 413 (empty body,
  no `x-request-id`, `Connection: close`). It is therefore set to `Number.MAX_SAFE_INTEGER`, and the
  64 KiB limit is enforced in `readJsonBody` for both `Content-Length` and chunked bodies. Verified: 65 536
  bytes are accepted and 65 537 get the contract 413, for both framings; a 200 MB body also gets the
  contract 413 within milliseconds. Bun drains the unread remainder of a rejected body, so the
  keep-alive connection stays usable.
- **Requests Bun's HTTP parser rejects** (e.g. `Content-Length` together with `Transfer-Encoding`, or a
  malformed request line) get Bun's own `400 Bad Request` with `Connection: close` before any JavaScript
  runs. They carry no problem body and no `x-request-id`. This is outside the contract's scope.
- **Empty body** (`Content-Length: 0` or no body) with a JSON content type → 400 `malformed-json`
  (`JSON.parse('')`), as the contract now requires (contract §1, fixed centrally after implementation).
- **Unspecified behaviour:** a repeated query key keeps its last value. HEAD on a GET route is answered by
  Bun from the GET handler (headers only). OPTIONS and trailing-slash paths → 404 problem.

## Worth investigating in the final measurements

These are architecture-driven hypotheses, not results:

- **Framework overhead on Bun.** Routing and parameter decoding are native here, and the JS path is one
  closure (`handle`) plus the handler. Comparing with Elysia/Hono/h3 on Bun isolates what their routing,
  context objects and hook pipelines add on top of the same `Bun.serve`.
- **Sync vs. async handlers.** GETs return a `Response` synchronously and POSTs return a Promise.
  Per-endpoint latency can show whether frameworks that make every handler async pay for it on Bun.
- **Error paths** (404/401/403/400 in `mixed`) allocate an `AppError` (stack capture) and serialize a
  problem body, like every other implementation. Their share of CPU per request should be similar across
  Bun backends unless a framework adds its own error machinery.
- **Query parsing** uses `URLSearchParams` on the query substring (no full `URL` parse). `catalog` is the
  scenario where frameworks with their own query parsers may differ.
- **Request id.** Requests without a client id cost one `crypto.randomUUID()`. This cost is the same for all
  backends, but it is a visible share of the very small `health` path.
- **Memory.** No framework objects are retained per route, so idle/peak RSS is close to the floor of Bun
  plus the shared dataset. The difference to framework backends on Bun shows their resident cost.
