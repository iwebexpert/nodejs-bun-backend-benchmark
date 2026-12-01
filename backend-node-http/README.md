# backend-node-http — Order Lab on native `node:http` (no framework)

This is the framework-free baseline: routing, body parsing, error mapping and response writing are
done by hand on `http.createServer`, with no dependencies besides `@nbb/shared`. On Bun, the same
`dist` runs through Bun's `node:http` compatibility layer. The source is 6 files and about 290 lines,
comments included.

## Structure

```
src/server.ts   createServer with the contract timeouts, listen, ready line, graceful shutdown
src/app.ts      request pipeline: request id → route match (404) → handler → JSON; one try/catch → problem
src/router.ts   minimal router: exact method + path, `:name` captures one non-empty segment (percent-decoded)
src/routes.ts   route table: 9 endpoints as plain handler functions returning { status, body, headers? }
src/auth.ts     authenticate(service, req) → Principal (401); requireRole(service, req, role) (401/403)
src/http.ts     target/query parsing, streaming JSON body reader (415/413/400), sendJson, sendProblem
```

Each handler runs the contract precedence in order: authenticate, then check the role, then read the
body (415, 413, malformed JSON), then validate path, query and body with the shared `validate`, and
finally call `OrderLab`. Handlers return their response instead of writing it. `app.ts` writes every
success, and `sendProblem` writes every error.

## Framework features used

There is no framework, so these are the `node:http` and platform APIs used directly:

- **`http.createServer({ keepAliveTimeout, headersTimeout, requestTimeout }, listener)`**: the
  `SERVER_TIMEOUTS` are passed as documented server options.
- **Routing**: a hand-written `Router` that scans 9 routes linearly, comparing `pathname.split('/')`
  segments. An unknown path or an unsupported method gives `undefined`, which becomes a 404 problem.
  There is no 405.
- **Query**: the request target is split at `?`, and `Object.fromEntries(new URLSearchParams(...))`
  turns the query into a plain object. `new URL(req.url, base)` is avoided on purpose because it
  would read `//host/path` as an authority.
- **Body**: `IncomingMessage` stream events (`data`/`end`/`error`).
  1. Check `Content-Type`; anything other than JSON is a 415.
  2. Reject a declared `Content-Length` above 65 536 bytes before reading.
  3. Otherwise count bytes while buffering, and on overflow (e.g. chunked bodies) stop buffering and
     reject with a 413.
  4. Decode as UTF-8 and run `JSON.parse`; a parse failure is 400 `malformed-json`.

  `for await` is not used. Leaving the loop early destroys the request, which also destroys the
  socket, so the 413 could never be sent.
- **Responses**: `res.writeHead(status, headers)` plus `res.end(JSON.stringify(body))`, with an
  explicit `Content-Length`. Without it, Node falls back to chunked encoding once `writeHead` has
  run. Success responses use `application/json; charset=utf-8`; problems use the shared headers
  (`application/problem+json`, plus `WWW-Authenticate` on 401). `node:http` adds no `x-powered-by`
  and no `ETag` of its own.
- **Errors**: one `try/catch` per request → `toProblemResponse`. Non-`AppError` values are logged
  with `console.error` and become a 500.
- **Shutdown**: on SIGTERM/SIGINT, `server.close()` + `server.closeIdleConnections()`, plus a 3 s
  fallback `process.exit(0)`.

## Versions

| Component | Version |
|---|---|
| `node:http` | built into the runtime |
| `@nbb/shared` | `workspace:*` (Zod 4.6.7) |
| TypeScript / `@types/node` | 7.0.2 / 24.19.4 (root devDependencies) |
| Runtimes | Node.js 24.22.3, Node.js 26.13.1, Bun 1.4.5 |
| Docker bases | `node:24.22.3-trixie-slim`, `node:26.13.1-trixie-slim`, `oven/bun:1.4.5-slim` |

## Runtimes

Verified matrix. Every run used a freshly started server.

| Target | Contract | Smoke (`mixed`, 3 s) | SIGTERM |
|---|---|---|---|
| native Node 24.22.3 (macOS) | 74/74 | 0 errors | exit 0, < 0.2 s |
| native Bun 1.4.5 (macOS) | 74/74 | 0 errors | exit 0, < 0.2 s |
| Docker `node24` | 74/74 | — | `docker stop` exit 0, 0.15 s |
| Docker `node26` | 74/74 | — | `docker stop` exit 0, 0.13 s |
| Docker `bun` | 74/74 | — | `docker stop` exit 0, 0.13 s |

Two further checks passed on all five targets:
- A 413 on a keep-alive connection (1 MB declared body, and 200 KB chunked) is followed by a
  successful request on the same socket.
- An idle keep-alive socket is closed during shutdown.

The body-limit boundaries, the timeouts and the client-abort case were checked natively only, on
Node 24 and Bun:
- Exactly 65 536 bytes is accepted and 65 537 bytes gets a 413, both for declared and chunked
  bodies.
- With short probe values, both runtimes enforce all three timeout options:
  - an idle keep-alive connection is closed;
  - incomplete headers get a 408;
  - an incomplete body gets a 408.

## Run

```bash
node_modules/.bin/tsc -p backend-node-http        # from the repo root
cd backend-node-http
PORT=3000 NODE_ENV=production node dist/server.js # or: bun dist/server.js
# Docker (repo root): targets node24 | node26 | bun
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-node-http --target node24 -t nbb/node-http:node24 .
```

## Deviations and limitations

The contract is fully met. The choices below cover behaviour the contract leaves unspecified, and some
differ from the Express reference:

- **Trailing slash, path case, HEAD/OPTIONS** → 404. HEAD is not derived from GET.
- **Repeated query keys**: the last value wins. Express's `simple` parser produces an array, which
  fails validation.
- **Empty JSON body** (`Content-Length: 0`) → 400 `malformed-json`, because `''` is not JSON.
  Express's body-parser turns it into `{}`, which gives a validation error.
- **Charset**: the body is always decoded as UTF-8, and any `charset` parameter is accepted.
  body-parser answers non-UTF charsets with 415.
- **Path parameters** are percent-decoded. A malformed escape is kept raw and then fails `path`
  validation (400).
- **Oversized bodies are drained, not cut off.** After a 413, the rest of the body is read and
  discarded so the keep-alive connection stays usable. That is Node's own handling of unread bodies
  (`req._dump()`), and Bun behaves the same. Draining is bounded by `requestTimeout` (120 s). The
  alternative, `Connection: close` with unread input, risks a TCP RST that makes the client lose
  the 413.
- **A client that aborts mid-body** (`ECONNRESET aborted`) is logged as an unexpected error, as in
  the Express reference. No response can be delivered.
- **Keep-alive timing**: the idle socket is actually closed after `keepAliveTimeout` plus Node's
  `keepAliveTimeoutBuffer` (default 1 s). Bun showed the same +1 s in the probe. The
  `Keep-Alive: timeout=65` header is sent on both runtimes.

## Worth investigating in the final measurements

These are architecture-driven hypotheses, not performance claims:

- **Framework cost**: node-http against Express, Fastify, Hono or Nest on the same runtime should
  isolate the cost of routing, middleware chains and response helpers, since the domain work is
  identical.
- **Bun's `node:http` layer**: comparing node-http on Bun with `bun-serve` should show what Bun's
  `node:http` emulation (IncomingMessage/ServerResponse objects on top of its native server) costs.
- **Error paths**: errors are thrown and caught in the same tick, with no extra event-loop phase
  (unlike Express's router `setImmediate` on error exits). Error responses should therefore have
  the same latency profile as success responses here.
- **Per-request work that frameworks may do differently**:
  - one `await` per request, even for synchronous handlers;
  - a `split('/')` of the path;
  - an eager `URLSearchParams` only when a `?` is present;
  - `Buffer.byteLength` for `Content-Length`;
  - a spread of the header object.
- **Body handling**: `orders-write` should show the cost of event-based buffering plus
  `Buffer.concat` and `JSON.parse`, compared with framework parsers that use `raw-body` or a native
  `Request.json()`.
