# backend-nestjs-express — Order Lab on NestJS 12 + Express adapter

NestJS 12 with `@nestjs/platform-express` (Express 5, `node:http` server; on Bun through its `node:http`
compatibility layer). The application itself lives in [`../nestjs-app`](../nestjs-app/README.md) and is
identical for the three NestJS backends; this package only contributes `src/main.ts`.

## Structure

```
src/main.ts                    ExpressAdapter bootstrap: Express settings, JSON body parser, body-parser error mapping
../nestjs-app/src/             shared Nest application (modules, controllers, guards, pipe, interceptors, filter, middleware)
dist/backend-nestjs-express/src/main.js   entry (tsc output; nestjs-app compiles to dist/nestjs-app/src)
```

## Framework features used

Shared (see `nestjs-app`): feature modules, controllers, `OrderLab` factory provider, `AuthGuard` +
`RolesGuard` (`Reflector.createDecorator` roles, `@Auth()` composition), `@CurrentPrincipal()` param
decorator, Nest 12 `@Param/@Query/@Body({ schema })` + global `SchemaValidationPipe` (shared `validate`),
interceptors for 415 and `Location`, global `@Catch()` filter writing problems via `HttpAdapterHost`,
`RequestIdMiddleware`, shutdown hooks + `BeforeApplicationShutdown` deadline.

Adapter-specific (`main.ts`):
- `NestFactory.create(…, new ExpressAdapter(), { bodyParser: false, logger: ['error', 'fatal'] })`.
- `app.disable('x-powered-by')`, `app.set('etag', false)` (Express adds both by default).
- `app.useBodyParser('json', { limit: 65536, strict: false })`: `express.json` for `application/json`
  only; other media types stay unread and get 415 from the interceptor after the guards.
- `mapAdapterError`: body-parser `type` (`entity.parse.failed`, `entity.too.large`,
  `encoding.unsupported`, `charset.unsupported`) → contract error. Nest's `ExpressAdapter.mapException`
  hands these to the filter as `HttpException` with the body-parser error as `cause`.

## Versions

`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` 12.6.3; Express 5.3.0 (router 2.3.0,
body-parser 2.4.0); `reflect-metadata` 0.2.2; `rxjs` 7.8.2; TypeScript 7.0.2; Zod 4.6.7 (via `@nbb/shared`).

## Runtimes

| Target | Contract | Graceful shutdown |
|---|---|---|
| native Node.js 24.22.3 | 74/74 | SIGTERM/SIGINT → exit 0 (≈ 0.01 s; 3.0 s with a half-sent request open) |
| native Bun 1.4.5 | 74/74 | same |
| Docker `node24` | 74/74 | `docker stop` → exit 0 |
| Docker `node26` | 74/74 | `docker stop` → exit 0 |
| Docker `bun` | 74/74 | `docker stop` → exit 0 |

NestJS does not officially support Bun; no failure was observed (startup, DI, guards, pipes,
interceptors, filter, shutdown). Smoke (`mixed`, 3 s): 0 errors on Node 24 and Bun.

## Run

```bash
node_modules/.bin/tsc -p backend-nestjs-express
(cd backend-nestjs-express && PORT=3000 NODE_ENV=production node dist/backend-nestjs-express/src/main.js)   # or: bun …
docker build -f docker/backend.Dockerfile --build-arg BACKEND=backend-nestjs-express \
  --build-arg ENTRY=dist/backend-nestjs-express/src/main.js --target node24 -t nbb/nestjs-express:node24 .
```

## Deviations and limitations

- **Body parsing precedes guards** (Nest registers the parser as Express middleware): an unauthenticated
  or wrong-role request with `Content-Type: application/json` and a malformed body → 400 `malformed-json`,
  with a body > 64 KiB → 413, instead of 401/403. All contract tests pass (non-JSON bodies are not read).
- Untested edge cases (Express/body-parser behaviour, kept): `application/json; charset=<not utf-*>` → 415
  before the guards; a `__proto__` key is an ordinary key (`JSON.parse`) → 400 `validation-error`
  (`unrecognized_keys`); `/products/1/` is served; `HEAD` is answered by `GET` routes.
- Contract cases fixed centrally after implementation (now tested): an empty JSON body (parsed as `{}` by
  body-parser) → 400 `malformed-json` via the `@ConsumesJson` interceptor; an undecodable path such as
  `/products/%FF` (`HttpException` 400 with a `URIError` cause) → 404 `not-found` via the shared filter.
- `application/problem+json` carries `; charset=utf-8` (Express `res.set` adds it); allowed by the contract.
- `SERVER_TIMEOUTS` are set on the `node:http` server (Bun accepts the properties; enforcement there not verified).

## Worth investigating in the final measurements

- **Nest pipeline vs. plain Express on the same router.** Compared with `backend-express`, every request
  additionally passes Nest's adapter hook middleware, the `{*path}` middleware layer, guard/pipe
  `async` steps (microtask hops) and, on `POST /orders`, two RxJS interceptors. The difference to
  `backend-express` is the cost of the Nest architecture on Express.
- **Error path.** Errors go through Nest's exception layer (`ExceptionsHandler` → filter →
  `httpAdapter.reply`); Nest's routes are on the root router (no mounted sub-routers), so the
  `setImmediate` deferral seen in `backend-express` for error responses may or may not appear here.
- **Same app, three adapters.** With `backend-nestjs-fastify` and `backend-nestjs-node` the application
  is byte-identical; differences isolate routing, body parsing and the reply path of each adapter.
