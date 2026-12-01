# backend-nestjs-node — Order Lab on NestJS 12 + NodeAdapter

NestJS 12 with `@nestjs/platform-node` (`NodeAdapter`: Nest directly on `node:http`, its own radix-tree
router and body parsers, no framework underneath; on Bun through its `node:http` compatibility layer).
The application itself lives in [`../nestjs-app`](../nestjs-app/README.md) and is identical for the three
NestJS backends; this package only contributes `src/main.ts`.

## Structure

```
src/main.ts                    NodeAdapter bootstrap: JSON body parser, body-parser error mapping
../nestjs-app/src/             shared Nest application (modules, controllers, guards, pipe, interceptors, filter, middleware)
dist/backend-nestjs-node/src/main.js   entry (tsc output; nestjs-app compiles to dist/nestjs-app/src)
```

## Framework features used

Shared (see `nestjs-app`): feature modules, controllers, `OrderLab` factory provider, `AuthGuard` +
`RolesGuard` (`Reflector.createDecorator` roles, `@Auth()` composition), `@CurrentPrincipal()` param
decorator, Nest 12 `@Param/@Query/@Body({ schema })` + global `SchemaValidationPipe` (shared `validate`),
interceptors for 415 and `Location`, global `@Catch()` filter writing problems via `HttpAdapterHost`,
`RequestIdMiddleware`, shutdown hooks + `BeforeApplicationShutdown` deadline.

Adapter-specific (`main.ts`):
- `NestFactory.create<NestNodeApplication>(…, new NodeAdapter(), { bodyParser: false, logger: ['error', 'fatal'] })`.
- `app.useBodyParser('json', { limit: 65536, strict: false })`: the adapter's own JSON parser
  (`secure-json-parse`, body-parser-compatible options and errors) for `application/json` only; other
  media types stay unread and get 415 from the interceptor after the guards.
- `mapAdapterError`: parser error `type` (`entity.parse.failed`, `entity.too.large`,
  `encoding.unsupported`, `charset.unsupported`) → contract error. `NodeAdapter.mapException` hands these
  to the filter as `HttpException` with the parser error as `cause`.
- No `x-powered-by`/`etag` by default; query strings parsed flat by `fast-querystring` (adapter default).

## Versions

`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-node` 12.6.3 (find-my-way 9.10.2, secure-json-parse
4.1.1, fast-querystring 1.1.2); `reflect-metadata` 0.2.2; `rxjs` 7.8.2; TypeScript 7.0.2; Zod 4.6.7
(via `@nbb/shared`).

## Runtimes

| Target | Contract | Graceful shutdown |
|---|---|---|
| native Node.js 24.22.3 | 74/74 | SIGTERM/SIGINT → exit 0 (≈ 0.01 s; 3.0 s with a half-sent request open) |
| native Bun 1.4.5 | 74/74 | same |
| Docker `node24` | 74/74 | `docker stop` → exit 0 |
| Docker `node26` | 74/74 | `docker stop` → exit 0 |
| Docker `bun` | 74/74 | `docker stop` → exit 0 |

NestJS does not officially support Bun; no failure was observed with the NodeAdapter either (it creates
its server with custom `IncomingMessage`/`ServerResponse` classes, which Bun's `node:http` accepts).
Smoke (`mixed`, 3 s): 0 errors on Node 24 and Bun.

## Run

```bash
node_modules/.bin/tsc -p backend-nestjs-node
(cd backend-nestjs-node && PORT=3000 NODE_ENV=production node dist/backend-nestjs-node/src/main.js)   # or: bun …
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-nestjs-node \
  --build-arg ENTRY=dist/backend-nestjs-node/src/main.js --target node24 -t nbb/nestjs-node:node24 .
```

## Deviations and limitations

- **Body parsing precedes guards** (the parser is router middleware ahead of the routes): an
  unauthenticated or wrong-role request with `Content-Type: application/json` and a malformed body → 400
  `malformed-json`, with a body > 64 KiB → 413, instead of 401/403. All contract tests pass.
- Untested edge cases (NodeAdapter behaviour, kept): `application/json; charset=<not utf-*>` → 415 before
  the guards; a `__proto__`/
  `constructor.prototype` key → 400 `malformed-json`; `/products/1/` is served; `HEAD` is answered by
  `GET` routes.
- **Router-level rejections**: an undecodable request target (`/products/%FF`, `HttpException` 400 with a
  `URIError` cause) and a path parameter longer than `maxParamLength` (100, e.g. a 150-digit id → 414)
  reach the shared filter, which maps both to 404 `not-found`; an empty JSON body (parsed as `{}`) is
  rejected by the `@ConsumesJson` interceptor as 400 `malformed-json` (contract §1, fixed centrally after implementation; now tested).
- `application/problem+json` is sent without a charset parameter (the adapter keeps a set Content-Type).
- `SERVER_TIMEOUTS` are set on the `node:http` server (Bun accepts the properties; enforcement there not verified).

## Worth investigating in the final measurements

- **Thinnest Nest adapter.** No framework underneath: radix-tree routing (find-my-way), Express-like
  request/response subclasses passed to `http.createServer`, one `writeHead()` per JSON reply. Against
  `backend-nestjs-express`/`-fastify` (identical application) this isolates the adapter layer; against
  `backend-node-http` it shows the cost of the Nest architecture itself.
- **Custom request/response classes on Bun.** The adapter relies on `node:http`'s
  `IncomingMessage`/`ServerResponse` options; how Bun's compatibility layer handles subclassed
  request/response objects may differ from Node.
- **Body parsing.** The adapter's own reader (chunk merging, `secure-json-parse` with a
  `__proto__`/`constructor` scan only when the text contains one) vs. body-parser on Express and
  Fastify's parser.
