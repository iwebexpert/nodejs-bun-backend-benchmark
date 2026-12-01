# Implementations

Twelve implementations of the same [contract](api-contract.md), all reusing the shared domain package
(`@nbb/shared`: business logic, Zod 4 schemas, auth, error model). Each directory has its own README
with structure, deviations and measurement hypotheses. Versions are exact (pnpm lockfile).

## Overview

| Directory | Framework (version) | HTTP layer | Docker runtimes | Native study |
|---|---|---|---|---|
| [backend-node-http](../backend-node-http) | none — `node:http` | Node `http.createServer` (Bun: node:http compatibility layer) | node24 · node26 · bun | — |
| [backend-bun-serve](../backend-bun-serve) | none — `Bun.serve` (Bun 1.4.5) | Bun native `routes` | bun | — |
| [backend-express](../backend-express) | Express 5.3.0 (router 2.3.0, body-parser 2.4.0) | node:http | node24 · node26 · bun | node24 · bun |
| [backend-fastify](../backend-fastify) | Fastify 5.12.8 (find-my-way 9.10.2) | node:http | node24 · node26 · bun | — |
| [backend-hono](../backend-hono) | Hono 4.13.23 | `@hono/node-server` 2.1.11 on Node, `Bun.serve` on Bun | node24 · node26 · bun | node24 · bun |
| [backend-elysia](../backend-elysia) | Elysia 1.4.32 | native Bun adapter; `@elysiajs/node` 1.4.5 (srvx 0.11.22) on Node | node24 · node26 · bun | — |
| [backend-h3](../backend-h3) | h3 2.0.8 (rou3 1.0.0) | srvx 1.0.8 (Node and Bun adapters) | node24 · node26 · bun | — |
| [backend-nestjs-express](../backend-nestjs-express) | NestJS 12.6.3 + `@nestjs/platform-express` | Express 5.3.0 | node24 · node26 · bun¹ | node24 · bun¹ |
| [backend-nestjs-fastify](../backend-nestjs-fastify) | NestJS 12.6.3 + `@nestjs/platform-fastify` | Fastify 5.12.8 | node24 · node26 · bun¹ | node24 · bun¹ |
| [backend-nestjs-node](../backend-nestjs-node) | NestJS 12.6.3 + `@nestjs/platform-node` (NodeAdapter) | node:http + find-my-way 9.10.2 | node24 · node26 · bun¹ | node24 · bun¹ |
| [backend-ultimate-express](../backend-ultimate-express) | ultimate-express 2.2.4 (Express 4 API) | uWebSockets.js v20.70.0 | node24 · node26 | — |
| [backend-uwebsockets](../backend-uwebsockets) | none — uWebSockets.js v20.72.0 | uWS (C++) | node24 · node26 | — |

¹ NestJS does not officially support Bun; all three adapters pass the contract and the equivalence
check on Bun 1.4.5 (`@nestjs/platform-ws` would not work, it is not used).
uWebSockets.js is a V8 native addon and cannot be loaded by Bun
(`symbol 'napi_register_module_v1' not found`), which excludes both uWS-based backends from Bun.

Every Docker and native target listed above passes the 74 contract tests and the response-equivalence
check (4 038 responses identical to the golden transcript).

## Architecture per implementation

| Implementation | Routing | Auth & roles | Validation wiring | Body parsing | Errors |
|---|---|---|---|---|---|
| node:http | small hand-written router (method + segments) | plain functions | shared `validate` | hand-written streaming reader with limit | one try/catch |
| Bun.serve | `routes` table, `fetch` fallback for 404 | plain functions | shared `validate` | `req.text()` / counted stream | wrapper per handler (Bun's `error` callback has no request) |
| Express | `Router` per resource on its prefix | middleware | shared `validate` in handlers | route-level `express.json` | error-handling middleware |
| Fastify | encapsulated plugins with prefixes, `decorateRequest` | route-level `onRequest` hooks | `setValidatorCompiler` with the shared schemas | JSON parser registered only in body-accepting plugins | `setErrorHandler`, `setNotFoundHandler`, `frameworkErrors` |
| Hono | sub-apps via `app.route()` | `createMiddleware` | `validator()` → shared `validate` | `hono/body-limit` + explicit 415 | `app.onError`, `app.notFound` |
| Elysia | plugins with prefixes | `auth` macro (`resolve`) | shared `validate` (route schemas would run before auth) | `jsonBody` macro, Elysia parser off | global `onError` |
| h3 | nested apps via `mount()`, route middleware | route middleware | Standard Schema helpers (`getValidatedQuery`, …) | `bodyLimit` + `readValidatedBody` | `onError` hook |
| NestJS ×3 | feature modules + controllers (shared `nestjs-app/`) | `AuthGuard`, `RolesGuard` (`Reflector.createDecorator`) | Nest 12 `@Body/@Query/@Param({ schema })` + global pipe → shared `validate` | adapter body parser (64 KiB) + `@ConsumesJson` interceptor | global `@Catch()` filter via `HttpAdapterHost` |
| ultimate-express | same files as backend-express | same | same | ultimate-express's own `express.json` | same |
| uWebSockets.js | `App().get/post` patterns, `any('/*')` | plain functions | shared `validate` | `res.collectBody(65536)` | wrapper per handler (an escaping exception kills the process) |

## Framework and runtime findings recorded during implementation

- **Express 5 (router 2.3.0)** defers error propagation out of a mounted router with `setImmediate`
  when the failing layer is the router's last one — measurable latency on error paths under load (pilot).
- **ultimate-express 2.2.4:** a numeric `limit` disables the body-size check (it is formatted, not parsed);
  `'65536b'` is used. It skips reading `Content-Length: 0` bodies and does not percent-decode path params.
  Only some routes are compiled to native uWS routes (static paths); parametrised routes go through its JS router.
- **@elysiajs/node 1.4.5** never sets `app.server`, so `app.stop()` fails on Node; the backend stops the
  srvx server it gets from the listen callback.
- **Fastify:** answers router failures (undecodable URL, parameters > 100 chars) before hooks; mapped via `frameworkErrors`.
- **NestJS:** body parsing in the adapter precedes guards (see contract §4); the NodeAdapter rejects
  parameters > 100 chars with 414 and the Express/Node adapters wrap undecodable paths in
  `HttpException(400)` — both mapped by the shared exception filter.
- **uWS-based servers:** fixed 10 s idle timeout, 4 KiB header limit; the raw uWS backend sends a
  `uWebSockets: 20` header (ultimate-express removes it); Docker images are larger (~500 MB) because
  uWS.js ships 15 prebuilt binaries (~95 MB).
- **Bun:** `Bun.serve` exposes a single `idleTimeout`; its own `maxRequestBodySize` would answer with a
  non-contract 413, so Bun-based servers enforce the 64 KiB limit themselves. On macOS a second Bun process
  can bind a port that is already in use (SO_REUSEPORT); the harness asserts the port is free before every
  native start.

## Hypotheses worth testing in the measurements (not results)

- Cost of the Fetch-API translation on Node (`@hono/node-server`, srvx for h3 and Elysia) vs. native
  `Request`/`Response` on Bun — the same code on two runtimes.
- NestJS adapter influence with identical application code (Express vs Fastify vs NodeAdapter).
- Express vs ultimate-express: the same Express code on node:http vs uWS.
- Framework "tax" over the two no-framework baselines (`node:http`, `Bun.serve`) and the uWS ceiling.
- Error-path costs (~11 % of the mixed workload): stack capture, extra `HTTPError` wrapping (h3),
  deferred propagation (Express), chunked error responses (Elysia on Node).
- Fastify response schemas (`fast-json-stringify`) and framework-native validators as a possible separate track.
