# Order Lab API contract

Order Lab is a small but realistic e-commerce/account API: a public catalog, JWT-authenticated
customer area, order placement with integer-cent pricing rules, and an admin aggregation endpoint.
Every implementation in this repository must expose **exactly** this contract. The executable
specification is the black-box test suite in [`bench/src/contract`](../bench/src/contract)
(74 tests), complemented by a response-equivalence check against a golden transcript
([`bench/src/equivalence`](../bench/src/equivalence)); this document explains both.

## 1. General rules

| Topic | Rule |
|---|---|
| Transport | HTTP/1.1, keep-alive. Server listens on `HOST` (default `0.0.0.0`) and `PORT` (default `3000`). |
| Content type | Success responses: `application/json` (charset parameter optional). Errors: `application/problem+json`. |
| Request id | Every response carries `x-request-id`. A client value matching `^[A-Za-z0-9._-]{1,64}$` is echoed, otherwise a UUID v4 is generated. |
| Headers that must be absent | `x-powered-by`, `etag`. |
| JSON bodies | Required `Content-Type: application/json` (parameters allowed) → otherwise **415**. Max **65 536 bytes** → otherwise **413**. Invalid JSON, **including an empty body**, → **400 malformed-json**. JSON primitives are parsed and then rejected by validation (**400 validation-error**). |
| Unknown routes / methods | **404** problem `not-found` (no 405). |
| URLs the router rejects | Malformed percent-encoding in the path or an over-long path parameter → a contract problem with `x-request-id`: **404 `not-found`** or **400 `validation-error`** (framework-specific, both accepted); never 500 or a raw framework body. |
| Trailing slashes, case of paths, repeated query keys, HEAD/OPTIONS, percent-encoded path ids | Unspecified; not tested. |
| Timeouts | `keepAliveTimeout` 65 s, `headersTimeout` 66 s, `requestTimeout` 120 s (set explicitly where the runtime allows). |
| Logging, compression, caching | Disabled. No response caching of any kind. |

### Error format (RFC 9457)

```json
{
  "type": "https://order-lab.example/problems/validation-error",
  "title": "Validation failed",
  "status": 400,
  "detail": "The request contains invalid data.",
  "errors": [{ "location": "body", "path": "items.0.quantity", "code": "too_small", "message": "…" }]
}
```

`errors` is present only for `validation-error`. `location` ∈ `path | query | body`; `path` is the
dot-joined Zod issue path (`""` for the root); `code` is the Zod 4 issue code. 401 responses also
carry `WWW-Authenticate: Bearer realm="order-lab"`.

| Status | `type` suffix | When |
|---|---|---|
| 400 | `validation-error` | schema validation failed |
| 400 | `malformed-json` | body is not valid JSON |
| 401 | `unauthorized` | missing (`Missing bearer token.`) or invalid/expired token (`Invalid or expired bearer token.`) |
| 401 | `invalid-credentials` | wrong email or password |
| 403 | `forbidden` | authenticated but wrong role |
| 404 | `not-found` | unknown route, product or order (foreign orders are reported as 404) |
| 413 | `payload-too-large` | body above 65 536 bytes |
| 415 | `unsupported-media-type` | body is not `application/json` |
| 422 | `unknown-product`, `insufficient-stock`, `unknown-coupon`, `coupon-expired`, `coupon-not-applicable` | business rules |
| 500 | `internal-error` | unexpected errors (must be logged) |

### Precedence

Route match (404) → authentication (401) → role (403) → content type (415) → body size (413) →
JSON syntax (400 `malformed-json`) → validation of **path, then query, then body**, stopping at the
first failing part (400 `validation-error`) → business rules (404/422).

### Authentication

`Authorization: Bearer <JWT>`; HS256, claims `sub` (user id as string), `role`
(`customer | admin`), `iss=order-lab`, `aud=order-lab-api`, `iat`, `exp` (TTL 3 600 s). Tokens are
issued by `POST /auth/login`. Verification is done by the shared `TokenService` (node:crypto HMAC);
frameworks wire it through their idiomatic mechanism (middleware, hook, guard, derive…).

## 2. Endpoints

| Method & path | Auth | Purpose | Success |
|---|---|---|---|
| `GET /health` | — | liveness | 200 `{"status":"ok"}` |
| `POST /auth/login` | — | issue a token | 200 `{accessToken, tokenType:"Bearer", expiresIn:3600, user}` |
| `GET /me` | any role | profile of the caller | 200 `UserProfile` |
| `GET /products` | — | catalog: filter, search, sort, paginate | 200 `Page<ProductSummary>` |
| `GET /products/:id` | — | product detail | 200 `ProductDetail` |
| `GET /orders` | any role | customers: own orders; admin: all. Newest first | 200 `Page<OrderSummary>` |
| `GET /orders/:id` | any role | order detail (foreign → 404) | 200 `OrderDetail` |
| `POST /orders` | `customer` | place an order | 201 `OrderDetail` + `Location: /orders/{id}` |
| `GET /admin/stats` | `admin` | aggregates over all orders | 200 `AdminStats` |

### Query parameters

`GET /products`: `page` (1–1000, default 1), `limit` (1–100, default 20), `category` (enum of 10),
`minPrice`, `maxPrice` (cents, 0–100 000 000, `minPrice ≤ maxPrice`), `q` (1–50 chars after trim,
case-insensitive substring of the name), `inStock` (`true|false`), `sort`
(`newest` (default) `price -price rating -rating name -name`; ties by id ascending).

`GET /orders`: `page` (1–1000, default 1), `limit` (1–50, default 10), `status`
(`pending paid shipped delivered cancelled`).

Integer parameters must match `^\d{1,9}$` (no coercion of `1.5`, `1e1`, ` 5`, or empty strings).
Unknown query parameters are ignored. Path ids must match `^[1-9]\d{0,8}$`.

### `POST /orders` body (unknown properties are rejected at every level)

```json
{
  "items": [{ "productId": 42, "quantity": 2 }],
  "shippingMethod": "standard",
  "shippingAddress": { "fullName": "…", "line1": "…", "line2": "optional", "city": "…", "postalCode": "10115", "country": "DE" },
  "couponCode": "WELCOME10"
}
```

1–20 items, unique `productId`, integer `quantity` 1–100; `shippingMethod` ∈ `standard|express`;
`country` ∈ `AT BE DE ES FR IT NL PL SE US`; postal code `^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$`;
coupon code `^[A-Z0-9]{3,20}$`.

## 3. Business rules

All money is **integer euro cents**; every rounding is explicit half-even integer rounding
(no floating-point money, no Decimal library).

1. `subtotal = Σ unitPrice × quantity`
2. volume discount: 5 % of every line with quantity ≥ 10
3. gold-tier customers: 3 % of (subtotal − volume discount)
4. coupon: `WELCOME10` 10 % (min. subtotal 50.00), `SAVE5` 5.00 fixed (min. 25.00), `FREESHIP`
   waives shipping, `SPRING2024` is expired
5. shipping: express 14.99; standard 4.99, free from 100.00 merchandise; +1.50 per started kg above 5 kg
6. VAT by destination country (0–25 %) on merchandise + shipping

Stock is checked (`quantity ≤ stock`) but not decremented. Created orders are kept in a FIFO ring
buffer of 2 000 entries so memory and response sizes stay stationary under load.

## 4. Known, documented deviations (untested; outside the measured workload)

- **NestJS (all adapters):** the HTTP adapter parses JSON bodies before Nest's guards run, so an
  unauthenticated request with a malformed or oversized JSON body gets 400/413 instead of 401.
  This is a structural property of NestJS; changing it would require bypassing the adapters' body
  parsers. Non-JSON bodies are not parsed early, so 401/403 still precede 415.
- **uWebSockets.js / ultimate-express:** fixed ≈ 10 s idle timeout (the 65 s keep-alive cannot be set),
  4 KiB header limit (larger headers get uWS's own `400` without `x-request-id`).
- **Bun.serve-based servers (`Bun.serve`, Hono/Elysia on Bun):** only `idleTimeout` exists; headers and
  request timeouts cannot be set. Requests rejected by Bun's HTTP parser get Bun's own `400`.
- **Fastify-based servers:** responses sent after a body-parse error (413, malformed JSON) carry
  `Connection: close`.

Details per implementation are in each `backend-*/README.md` and in [backends.md](backends.md).

## 5. Data

A deterministic dataset is generated at startup by the shared package (seeded PRNG, integer-only
arithmetic, identical on V8 and JavaScriptCore): 2 000 products, 1 admin
(`admin@example.com` / `admin-pass`), 100 customers (`customer001…customer100@example.com` /
`customer-pass`, every 5th is gold tier) and 2 000 historical orders.
