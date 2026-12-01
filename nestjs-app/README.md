# nestjs-app — the Order Lab application shared by the three NestJS backends

The Nest application code (modules, controllers, guards, pipes, interceptors, filter, middleware) used
unchanged by `backend-nestjs-express`, `backend-nestjs-fastify` and `backend-nestjs-node`. Only each
backend's `src/main.ts` differs, so differences between the three backends isolate the HTTP adapter.

This directory is **not a package**. Each backend compiles it into its own `dist/` (`tsconfig`:
`rootDir: ".."`, `include: ["src", "../nestjs-app/src"]`, `paths` mapping `@nestjs/common`,
`@nestjs/core`, `rxjs` and `@nbb/shared` to that backend's `node_modules`), so every process loads
exactly one copy of each `@nestjs/*` package. Rules for this directory: import only the package roots
of those four packages, never a platform package.

## Structure

```
app.module.ts               AppModule.forRoot(options): feature modules, APP_FILTER, APP_PIPE,
                            ShutdownDeadline, RequestIdMiddleware for all routes
app-options.ts              the only adapter-specific input: mapAdapterError(cause) for body-parser errors
order-lab.module.ts         OrderLab through a factory provider (JWT_SECRET from the environment), exported
serve.ts                    adapter-independent bootstrap: SERVER_TIMEOUTS, shutdown hooks, listen, ready line
shutdown-deadline.ts        BeforeApplicationShutdown hook: exit 0 after 3 s at the latest
http/request-id.middleware.ts   NestMiddleware: x-request-id on every response
http/problem-details.filter.ts  @Catch() filter: every error → RFC 9457 problem through HttpAdapterHost
http/schema-validation.pipe.ts  global pipe for @Param/@Query/@Body({ schema }) → shared validate()
http/consumes-json.ts       JsonContentTypeInterceptor (415) + @ConsumesJson()
http/location.ts            LocationInterceptor + @Location(body => url) (201 + Location)
auth/auth.guard.ts          AuthGuard: bearer token → request.principal (shared TokenService)
auth/roles.guard.ts         @Roles (Reflector.createDecorator) + RolesGuard
auth/auth.decorator.ts      @Auth(...roles) = UseGuards(AuthGuard, RolesGuard) [+ @Roles]
auth/principal.ts           @CurrentPrincipal() param decorator
health/ account/ products/ orders/ admin/   one feature module each (module + controller)
```

Routes: `HealthController` (`GET /health`), `AuthController` (`POST /auth/login`, `@HttpCode(200)`),
`MeController` (`GET /me`), `ProductsController`, `OrdersController` (class-level `@Auth()`,
`@Roles(['customer'])` on `POST`), `AdminController` (class-level `@Auth('admin')`).

## Request pipeline and contract precedence

```
adapter: route match ─ JSON body parser (application/json only, 64 KiB)
  → RequestIdMiddleware → AuthGuard (401) → RolesGuard (403)
  → JsonContentTypeInterceptor (415) → LocationInterceptor
  → SchemaValidationPipe (path | query | body → 400 validation-error)
  → handler → OrderLab (404/422) → adapter reply
any throw → ProblemDetailsFilter
```

- **Validation.** Controllers declare schemas with Nest 12's `@Param({ schema })`, `@Query({ schema })`,
  `@Body({ schema })`. The global `SchemaValidationPipe` (APP_PIPE) maps the parameter type
  (`param`/`query`/`body`) to the contract location and calls the shared `validate()`, so the 400 body
  is exactly the shared one. Nest's `StandardSchemaValidationPipe` was not used: its `exceptionFactory`
  receives no parameter location, Standard Schema issues carry no `code`, and it strips `__proto__`
  keys before validating. No handler has more than one validated part, so path → query → body holds trivially.
- **415** is an interceptor because interceptors run after *all* guards and before *all* pipes, which is
  the contract order 401 → 403 → 415 → validation regardless of where guards are bound.
- **201 + Location.** 201 is Nest's default status for `@Post()`; the `Location` header is set by an
  interceptor from the handler's result via `HttpAdapterHost` (adapter-agnostic; `@Header()` is static only).
- **Errors.** `ProblemDetailsFilter` (APP_FILTER, `@Catch()`) maps `AppError` as is, Nest's
  `NotFoundException` for unmatched routes/methods to `not-found`, adapter body-parser errors through
  `mapAdapterError` (Nest 12 adapters hand them to filters as `HttpException` with the adapter's error as
  `cause`), router-level rejections (an `HttpException` whose cause is a `URIError`, or status 414) to
  `not-found`, everything else to 500 + `console.error`. It writes headers and body only through
  `httpAdapter.setHeader/reply`. It also sets `x-request-id` when the error happened before Nest
  middleware ran (body-parser errors on Express and NodeAdapter).
- **Shutdown.** `enableShutdownHooks(['SIGTERM','SIGINT'], { useProcessExit: true })`: Nest closes the
  server and exits 0 (its default re-raises the signal, i.e. exit 143). `ShutdownDeadline` bounds the
  close at 3 s (a half-sent request otherwise keeps `server.close()` waiting).
- **Logger**: `['error', 'fatal']` (no per-request logging; Nest never logs handled errors).

## Deviations common to the three adapters

- **Body parsing precedes guards.** All three adapters parse JSON bodies before Nest's pipeline, so an
  *unauthenticated* (or wrong-role) request with `Content-Type: application/json` and a malformed body
  gets 400 `malformed-json`, and one with a body over 64 KiB gets 413, instead of 401/403. Covered tests
  pass: non-JSON bodies are never read by the adapter, so `text/plain` without a token → 401, with a
  token → 415, then malformed → 400, too large → 413.
- Request targets with an invalid percent-encoding (e.g. `/products/%FF`) or over-long path parameters
  → 404 `not-found` problem (the Fastify adapter maps them in its `main.ts`, see that README).
- An empty JSON body → 400 `malformed-json`: the Express and Node adapters parse it as `{}`, so the
  `@ConsumesJson` interceptor rejects `Content-Length: 0`.
