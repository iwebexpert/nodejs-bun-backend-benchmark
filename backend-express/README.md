# backend-express — Order Lab on Express 5

Express 5.3.0, Node.js `node:http` server (on Bun through its `node:http` compatibility layer).

## Structure (idiomatic Express)

```
src/server.ts              node:http server, explicit timeouts, ready line, graceful shutdown
src/app.ts                 app settings, global request-id middleware, routers, 404 + error handler
src/routes/*.ts            one Router per resource, mounted on its own prefix
src/middleware/auth.ts     authenticate (bearer → req.principal), requireRole(role)
src/middleware/json-body.ts  415 check + express.json({ limit: 64 KiB, strict: false }) per route
src/middleware/errors.ts   body-parser error types → contract problems, central RFC 9457 handler
```

Settings: `x-powered-by` disabled, ETag disabled, `query parser: simple`.
Validation uses the shared Zod schemas inside handlers; business logic is the shared `OrderLab` service.

## Notes and deviations

- Body parsing is route-level (not `app.use(express.json())`) so that 401/403 take precedence over
  body errors, as the contract requires.
- `strict: false` lets JSON primitives reach schema validation (400 `validation-error`) instead of
  body-parser's own 400, matching runtimes that use plain `JSON.parse`.
- body-parser turns an empty body into `{}`; its documented `verify` hook rejects an empty raw body as
  400 `malformed-json` (contract: an empty body is not JSON).
- The router throws a `URIError` (status 400) for path parameters with invalid percent-encoding; the
  error handler maps it to 404 `not-found` instead of an unhandled 500.
- **Router exit cost (measured in the Express pilot that validated the methodology; its raw data are not published).** Express 5 uses router 2.3.0, which defers via
  `setImmediate(done, err)` when a request leaves a mounted `Router` from its *last* layer
  (unhandled or with an error). Under saturation this adds one event-loop phase: in the pilot
  (closed model, 64 connections) such error responses (`GET /products/:id → 404`,
  `GET /admin/stats → 403`, `POST /orders → 400`) had p50 ≈ 3.6 ms vs ≈ 2.3 ms for all other
  responses; at a moderate fixed rate the difference disappears. This is genuine Express behaviour
  and is deliberately not worked around. Routers are mounted on their own prefixes so that
  successful requests never traverse an unrelated router.
