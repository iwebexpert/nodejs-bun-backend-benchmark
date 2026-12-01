# backend-uwebsockets — Order Lab on raw uWebSockets.js

uWebSockets.js 20.72.0 used directly (no framework on top): the "Node ceiling" of this study.
HTTP parsing, routing, timers and socket I/O run in the uWebSockets/uSockets C++ core; JavaScript only
sees one callback per request. Everything a framework would provide is written out here in ~260 lines
(`src/http/`), which also shows how much code a framework saves.

## Structure

```
src/server.ts          App + listen(host, port), ready line, graceful shutdown (listen socket close + app.close())
src/app.ts             route table: health, resource registrations, wildcard 404
src/http/router.ts     Router: request snapshot (id, params, query), auth/role, 415, body, precedence
src/http/body.ts       collectBody (64 KiB limit → 413) + JSON parsing (400 malformed-json)
src/http/respond.ts    respond(): run handler, serialise, write corked response; central problem mapping
src/routes/*.ts        handlers per resource: validate (shared Zod schemas) → OrderLab → ok()/created()
```

Request flow (contract precedence): uWS route match (else `any('/*')` → 404) → capture request id,
`authorization`, `content-type`, path params and query values **synchronously** (the `HttpRequest` is
stack-allocated and invalid after the callback returns) → 401/403 → 415 → body collected (413) →
`JSON.parse` (400 malformed-json) → handler validates path → query → body → business rules.

## Framework features used

- `uWS.App()`, method routes (`get`, `post`) with `:param` patterns, `any('/*')` as fallback (wildcards have
  the lowest router priority, so it only sees unmatched paths and unsupported methods).
- `req.getHeader(lowerCaseKey)`, `req.getParameter(index)`, `req.getQuery(key)` (decoded, first value),
  `req.getMethod()`.
- `res.collectBody(maxSize, cb)` — the uWS.js helper on top of `onDataV2`: chunks are accumulated in C++
  and handed over once; `null` when the body exceeds 65 536 bytes. Used instead of a hand-written
  `onData` accumulator because it is the library's own mechanism for exactly this (same observable
  behaviour, verified with Content-Length and chunked bodies at 65 536 / 65 537 / 70 000 / 2 000 000 bytes).
- `res.onAborted` registered whenever the response is not sent synchronously (body routes only);
  the response object is never touched after abort.
- `res.cork(cb)` around the asynchronous (post-body) response; synchronous route handlers are corked by
  uWS already. `writeStatus` (full status line) → `writeHeader` → `end`.
- `listen(host, port, cb)`, `us_listen_socket_close`, `app.close()`.
- Central error mapping: `respond()` wraps every handler in `try/catch` and maps through the shared
  `toProblemResponse` (non-`AppError` → `console.error` + 500). This is mandatory with uWS: an exception
  escaping a route callback terminates the process (verified).

No response caching, no pre-built responses, no `DeclarativeResponse`, no worker threads/`addChildAppDescriptor`.

## Versions

| Package | Version |
|---|---|
| uWebSockets.js | 20.72.0 — `github:uNetworking/uWebSockets.js#v20.72.0`, tarball commit `c452ac24524cac8eedc6c08b3025038c6e349712` (lockfile); binaries built from source commit `42aee84b3677747ec7417c406c593898e81f2100` |
| prebuilt binaries | `uws_{darwin,linux,win32}_{arm64,x64}_{127,137,147}.node` (Node ABI 127 = Node 22, 137 = Node 24, 147 = Node 26; glibc only) |
| @nbb/shared | workspace (zod 4.6.7) |
| TypeScript | 7.0.2 (root) |

The loader's error message still says "v20.70.0" — a stale string in the upstream `index.js`, not a version mismatch.

## Runtimes

| Runtime | Native (macOS arm64) | Docker (linux arm64) |
|---|---|---|
| Node.js 24.22.3 | 74/74 | 74/74 |
| Node.js 26.13.1 | — (Docker-only by policy) | 74/74 |
| Bun 1.4.5 | fails at startup | fails at startup (exit code 1) |

Bun error (identical natively and in Docker): `TypeError: symbol 'napi_register_module_v1' not found in
native module. Is this a Node API (napi) module?`, wrapped by the uWS loader in
`This version of uWS.js (v20.70.0) supports only Node.js versions 22, 24 and 26 …`. uWS.js is a V8 C++
addon, not a Node-API module, and Bun only loads Node-API addons. Bun was not worked around.

Graceful shutdown: SIGTERM with an idle keep-alive connection open → exit code 0 after ≈ 20 ms natively,
`docker stop -t 5` ≈ 140 ms, exit code 0.

## Run

```bash
node_modules/.bin/tsc -p backend-uwebsockets
(cd backend-uwebsockets && PORT=3000 HOST=127.0.0.1 NODE_ENV=production node dist/server.js)
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-uwebsockets --target node24 -t nbb/uwebsockets:node24 .
```

## Deviations and limitations

- **Timeouts (`SERVER_TIMEOUTS`) cannot be applied.** uWS has one fixed HTTP idle timeout of 10 s
  (compile-time constant in the C++ core, no JS API). Measured: an idle keep-alive connection, a connection
  that never sends and one with incomplete headers are all closed after ≈ 11.5 s (uSockets timer
  granularity is 4 s). So keep-alive is ≈ 10 s instead of 65 s; there is no separate headers or total
  request timeout.
- **Fingerprint header.** Every response carries `uWebSockets: 20` (removable only at compile time,
  `UWS_HTTPRESPONSE_NO_WRITEMARK`). It is not `x-powered-by`, so the contract is met; uWS also adds `Date`
  and `Content-Length` itself.
- **Request header limit 4 KiB** (default of `UWS_HTTP_MAX_HEADERS_SIZE`; Node's default is 16 KiB).
  Larger header blocks get uWS' own `400 Bad Request` HTML page with `Connection: close` — no problem body,
  no `x-request-id`. The env var works at runtime (verified with 16384) but is left at its default.
- **Routing details (unspecified by the contract):** paths are case-sensitive (`/Products/1` → 404); no
  trailing-slash normalisation (`/products/` → 404); HEAD is not mapped to GET routes and gets the 404
  problem headers **without** a body (uWS would otherwise write the body on a HEAD response, breaking
  keep-alive framing); repeated query keys → first value; `+` in the query decodes to a space.
  uWS hands out raw path segments, so params are percent-decoded by the router when they contain `%`.
- **Empty JSON body** (`Content-Type: application/json`, length 0) → 400 `malformed-json`
  — what the contract requires (contract §1, fixed centrally after implementation).
- `Expect: 100-continue` is answered by uWS automatically.
- **Shutdown:** uWS has no "close idle connections only"; after the listen socket is closed,
  `app.close()` force-closes all remaining connections. Handling is synchronous except for body
  collection, so only a POST whose body is still in transit could be cut.
- **Image size:** the package ships 15 prebuilt binaries (≈ 95 MB for all platforms) into the production
  `node_modules`; the Node images are ≈ 490–510 MB.

## Worth investigating in the final measurements

- The core hypothesis: with HTTP parsing, routing and writes in C++, CPU per request should be dominated
  by the shared domain work (Zod validation, HMAC JWT verification, `JSON.stringify`). Profiles should show
  how much framework overhead is left at all — this target is the floor the Node frameworks approach.
- JS↔C++ crossings per request: 1–3 `getHeader`, `getParameter`, one `getQuery(key)` per declared query
  key (8 for `/products`), 3–4 `writeHeader` + `writeStatus` + `end`. Relevant for the `health` scenario.
- `collectBody` (single native buffer) vs. JS-side accumulation for `POST /orders` (`orders-write`).
- The fixed 10 s idle timeout: in open-model runs at low per-connection rates, or across pauses longer than
  10 s, the server closes keep-alive connections; a request racing with that close can surface as a
  transport error in the generator. Check reconnects/errors before attributing anything to latency.
- Response corking means one write per response; compare syscalls/CPU with `node:http` at equal load.
- uWS.js 20.72.0 vs 20.70.0 (used by ultimate-express): results of the two uWS-based targets are only
  comparable with that version difference in mind.
