# backend-ultimate-express — Order Lab on ultimate-express

ultimate-express 2.2.4: an Express 4 API re-implemented on uWebSockets.js (a V8 C++ addon). This
backend answers *"what does the same Express code gain on uWebSockets.js?"*, so it is a file-for-file
copy of [`backend-express`](../backend-express) with only the changes ultimate-express requires.

## Structure

```
src/server.ts                app.listen() (uWS owns the socket), ready line, SIGTERM/SIGINT → close
src/app.ts                   app settings, global request-id middleware, routers, 404 + error handler
src/routes/*.ts              one Router per resource, mounted on its own prefix (identical to backend-express)
src/middleware/auth.ts       authenticate (bearer → req.principal), requireRole(role)
src/middleware/json-body.ts  415 check + ultimate-express's own express.json() per route, parser errors → contract
src/middleware/errors.ts     404 handler, central RFC 9457 error handler
```

## Framework features used

- Express 4 API: `Router` per resource, route-level middleware chains, `app.use` 404 + 4-argument
  error handler, `res.status().set().json()`, `res.location()`. Validation uses the shared Zod schemas
  inside handlers; business logic is the shared `OrderLab` service.
- Settings: `x-powered-by` disabled, `etag` false, `query parser: simple` (fast-querystring),
  `declarative responses` false; otherwise framework defaults (`express()`).
- Built-in `express.json()` (ultimate-express's own parser, reads straight from uWS `onData`).
- ultimate-express compiles routes at `listen()` into native uWS routes where possible (needs the
  default `case sensitive routing`); everything else goes through one uWS `any('/*')` route and the JS router.

## Versions

| Package | Version |
|---|---|
| ultimate-express | 2.2.4 |
| uWebSockets.js | 20.70.0 (GitHub tarball `b1092c70…`, source commit `8ea373ad…`), transitive |
| @types/express | 4.17.25 (shipped as a dependency of ultimate-express) |
| fast-querystring | 1.1.2 (`query parser: simple`) |
| TypeScript | 7.0.2 |

## Runtimes

| Runtime | Result |
|---|---|
| native Node 24.22.3 (macOS arm64) | contract 74/74; smoke 65 627 requests / 0 errors; SIGTERM → exit 0 in ~30 ms |
| native Bun 1.4.5 | **fails at import** (see below) |
| Docker `node24` (24.22.3) | contract 74/74; `docker stop` → exit 0 |
| Docker `node26` (26.13.1) | contract 74/74; `docker stop` → exit 0 |
| Docker `bun` (1.4.5) | **fails at import**, exit 1 |

Bun reports `process.versions.modules = 147`, so uWS.js loads `uws_<platform>_<arch>_147.node`, which is a
V8-API addon, not Node-API:

```
error: This version of uWS.js (v20.70.0) supports only Node.js versions 22, 24 and 26 on (glibc) Linux, macOS and Windows, …
TypeError: symbol 'napi_register_module_v1' not found in native module. Is this a Node API (napi) module?
```

uWS.js also needs glibc (no Alpine) and ships prebuilt binaries only for Node ABIs 127/137/147.

## Run

```bash
node_modules/.bin/tsc -p backend-ultimate-express
(cd backend-ultimate-express && PORT=3000 NODE_ENV=production node dist/server.js)
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-ultimate-express --target node24 -t nbb/ultimate-express:node24 .
```

## Deviations and limitations

Code differences from backend-express (all else is identical, including the routers):

- **Body limit as a string (`'65536b'`).** ultimate-express runs `limit` through `bytes()`, which
  *formats* a number (`65536 → '64KB'`). Every size comparison is then against `NaN`, so a numeric
  limit silently turns the check off. With the numeric limit from backend-express, the 413 contract
  tests got 400 `validation-error` instead: the 70 kB body was read and parsed in full.
- **Parser errors are mapped in `json-body.ts`.** ultimate-express's parser is not body-parser. Invalid
  JSON comes back as the bare `SyntaxError`, an unknown `Content-Encoding` as a plain `Error`, and only
  the 413 error keeps `type: 'entity.too.large'`. The mapping happens where the parser calls `next`, so
  no other `SyntaxError` can turn into `malformed-json`. `errors.ts` therefore has no body-parser type map.
- **`type: () => true`.** A string `type` is compared exactly and case-sensitively before `;`, so
  `Application/JSON` would pass our 415 check but skip parsing. The media type is already checked by
  `isJsonContentType`. `strict: false` is kept for intent only: ultimate-express never rejects primitives.
- **Default worker thread kept.** ultimate-express starts one worker thread for `express.static`/`res.sendFile`, which
  this API never uses. `express({ threads: 0 })` would save ~11 MB RSS in a minimal app (36.8 vs 25.9 MB on Node 24),
  but framework defaults are kept for every backend, so it is not applied; it is a documented tuning option.
- **Empty JSON body.** ultimate-express skips reading a `Content-Length: 0` body (`req.body = {}`) before
  any parser hook runs, so the 415 middleware also rejects `Content-Length: 0` as 400 `malformed-json`;
  empty chunked bodies are rejected by the parser's `verify` hook (contract: an empty body is not JSON).
- **`declarative responses` off.** When a handler is simple enough, ultimate-express compiles it into a pre-built native uWS
  response. That counts as a forbidden pre-built response. No route here qualifies anyway, because the global middleware rules it out.
- **No `SERVER_TIMEOUTS`.** There is no `node:http` server. uWS has a fixed 10 s HTTP idle timeout,
  compiled in. Measured: idle keep-alive, never-sending and incomplete-header connections were closed
  after 9.6 s. ultimate-express hard-codes `Keep-Alive: timeout=10` on every response. There are no
  separate headers or request timeouts.
- **Shutdown is not a drain.** `listen()` returns the app, and `close()` calls uWS `App.close()`, which
  closes the listen socket *and every connection* synchronously. ultimate-express does not expose the
  listen socket, so `us_listen_socket_close` is out of reach. An in-flight upload is cut off with no
  response (measured: closed 4 ms after SIGTERM, 0 response bytes). The 3 s fallback timer is not needed.

Observable behaviour outside the contract (not tested; differs from backend-express):

- Routing is **case-sensitive** (the ultimate-express default, needed for native routes): `/Products` → 404.
- Path params are **not percent-decoded**: `/products/%31` → 400 `path:id` (Express: 200).
- Request headers above **4 KB**: uWS answers by itself with `400 Bad Request`, `Connection: close`
  and an HTML body naming `uWebSockets/20 Server`, with no `x-request-id`. Node answers 431 only above 16 KB.
  `UWS_HTTP_MAX_HEADERS_SIZE` is read when the addon loads; it is left at the default.
- The automatic `uWebSockets: 20` response header is turned off by ultimate-express at import
  (`uWS._cfg('999999990007')`). No regular response carries it.
- `OPTIONS` on a known path → 200 `Allow: GET,HEAD`. On an unknown path → 404 problem.
- `catch async errors` is not enabled. With Express 4 semantics, a rejected promise would not reach the
  error handler. All handlers here are synchronous, and synchronous throws are caught.
- An early 413 (from `Content-Length`) keeps the connection alive. uWS discards the rest of the body,
  and the next pipelined request is answered.

## Worth investigating in the final measurements

- **Native and fallback routes split the mixed scenario.** At `listen()`, these are compiled into native uWS routes (output of instrumenting `uwsApp`):
  `GET /health`, `GET /me`, `POST /auth/login` and `GET /admin/stats`. `GET|POST /orders/` and
  `GET /products/` are compiled **only with a trailing slash**: a router's `'/'` becomes `/products/`.
  Param routes (`/:id`) are never compiled (`route.complex`). So `GET /products`, `GET|POST /orders`,
  `GET /products/:id`, `GET /orders/:id` and every 404 run through `any('/*')` and a linear JS walk over app and router layers.
  Expect per-endpoint differences that backend-express does not show.
- **No `setImmediate` on router exit.** Dispatch is promise-based (an `async _routeRequest` per router
  level). The error-path latency gap measured for Express 5 (router 2.x) should be absent or smaller.
- **10 s idle timeout.** A load-generator connection idle for more than ~10 s gets closed: between phases,
  or at a low open-model rate. Watch for reconnects or connection errors.
- **Single thread, no `node:http`.** HTTP parsing, header writing (corked, one syscall) and the `Date` header are handled in
  C++. JS still copies all request headers into an array for every request and builds Express-like
  `req`/`res` objects (Readable/Writable subclasses).
- **Image size.** The uWS.js package ships 15 prebuilt binaries (91 MB), so the image is ~500 MB
  (node24), against 368 MB for backend-express.
