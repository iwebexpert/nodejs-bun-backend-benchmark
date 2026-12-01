# Adding a backend implementation

Each implementation lives in its own top-level directory `backend-<name>` as a pnpm workspace package.
The goal is a **fair, idiomatic** implementation: identical observable behaviour, framework-native
architecture. Existing implementations are described in [backends.md](backends.md).

## What is shared (must be reused, not re-implemented)

`@nbb/shared` contains everything that is *not* framework behaviour:

- `OrderLab` service: dataset, business rules, data scoping, pricing, login/token issuing,
  `authenticate(authorizationHeader)` (bearer parsing + HS256 verification);
- Zod 4 request schemas (`productListQuerySchema`, `idParamsSchema`, `orderListQuerySchema`,
  `loginBodySchema`, `createOrderBodySchema`) and `validate(schema, input, location)`;
- `Errors.*` factories, `AppError` and `toProblemResponse(error)` (status, headers, RFC 9457 body);
- `resolveRequestId`, `isJsonContentType`, `API.bodyLimitBytes`, `SERVER_TIMEOUTS`,
  `readServerSettings`, `logReady`.

## What the framework owns (use idiomatic mechanisms)

| Concern | Examples |
|---|---|
| Routing & path params | Express `Router`, Fastify route plugins, Hono sub-apps, Elysia plugins, h3 nested apps, Nest controllers |
| Middleware / hooks | request id, authentication, role check (middleware, `onRequest` hooks, macros, Guards) |
| Body parsing & limits | the framework's parser configured to 65 536 bytes, with 415/413/400 mapped to the contract |
| Validation wiring | the shared Zod schemas through the framework's validation mechanism (validator compiler, `validator()`, Standard Schema helpers, Pipes) or the shared `validate` — output must match the contract exactly |
| Error mapping | central error handler / `onError` / exception filter using `toProblemResponse` |
| Serialization | framework default JSON serialization (no response schemas in the main track) |
| Server bootstrap | `PORT`/`HOST`, `SERVER_TIMEOUTS` where supported, `logReady(...)` once listening, graceful SIGTERM |

When the server API differs per runtime (`Bun.serve` vs a Node adapter), one compiled entry detects
`process.versions.bun` and lazily imports the runtime-specific module, so the **same `dist` runs everywhere**.

## Hard rules

1. Pass the full contract suite against a **freshly started** server:
   `TARGET_URL=http://127.0.0.1:3000 pnpm test:contract`.
2. Pass the response-equivalence check on another fresh server:
   `node bench/src/equivalence/check.ts --target http://127.0.0.1:3000` (status, media type, contract
   headers and canonical body of ~4 000 responses must equal the golden transcript).
3. Precedence, status codes, problem types, headers (`x-request-id`; no `x-powered-by`, no `etag`)
   and DTO key sets must match exactly.
4. No response caching, pre-built responses, memoization of responses, per-request logging,
   compression, clustering or framework "benchmark modes"; framework defaults are kept unless the
   contract requires otherwise (every non-default setting is justified in the backend's README).
5. Production settings: `NODE_ENV=production`; dependencies pinned to exact versions (`savePrefix: ''`).
6. Emit JavaScript with the repository's TypeScript compiler (`tsc -b`).
7. Register the backend in `BACKENDS` (`bench/src/harness/config.ts`) with its entry, the runtimes
   verified in Docker, the runtimes of the native study and the reason for every unsupported runtime.
   Add `"files": ["dist"]` to its package.json; the shared `docker/backend.Dockerfile`
   (`--build-arg BACKEND=… ENTRY=…`) then builds the `node24`, `node26` and `bun` images.
8. Write `backend-<name>/README.md`: structure, framework features used, versions, verified runtimes,
   commands, deviations and limitations, and what is worth investigating in the measurements.

## NestJS layout

The three NestJS backends share one application (`nestjs-app/`, not a package). Each adapter backend
compiles it into its own `dist` (`rootDir: ".."`) and its tsconfig `paths` map the shared code's
`@nestjs/*`, `rxjs` and `@nbb/shared` imports to the backend's own `node_modules`, so every process
loads exactly one `@nestjs/core`. Adapter-specific code is limited to each backend's `src/main.ts`.
