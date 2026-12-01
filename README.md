# nodejs-bun-backend-benchmark

An engineering benchmark of modern TypeScript backend frameworks on **Node.js** and **Bun**:
not a "hello world" leaderboard, but a reproducible study of throughput, latency under load,
CPU and memory cost, stability, cold start and implementation complexity — using a small but
realistic REST API that every framework implements identically.

> **Status:** all 12 implementations are complete and verified (contract tests + response
> equivalence on every target). The full study on an Apple M4 Max (Mac Studio) is complete: raw
> records, generated tables and charts, and a detailed report (in Russian) are in
> [results/2026-12-01-m4max/](results/2026-12-01-m4max/). A second run on Linux (AMD Ryzen 7 H 255)
> is pending; results from one machine are not generalised to other platforms.

## Participants

| Implementation | Version | Docker (primary) | Native (secondary) |
|---|---|---|---|
| native `node:http` | Node.js built-in | Node 24 · Node 26 · Bun | — |
| native `Bun.serve` | Bun 1.4.5 | Bun | — |
| Express | 5.3.0 | Node 24 · Node 26 · Bun | Node 24 · Bun |
| Fastify | 5.12.8 | Node 24 · Node 26 · Bun | — |
| Hono | 4.13.23 | Node 24 · Node 26 · Bun | Node 24 · Bun |
| Elysia | 1.4.32 | Node 24 · Node 26 · Bun | — |
| h3 | 2.0.8 | Node 24 · Node 26 · Bun | — |
| NestJS + Express adapter | 12.6.3 | Node 24 · Node 26 · Bun | Node 24 · Bun |
| NestJS + Fastify adapter | 12.6.3 | Node 24 · Node 26 · Bun | Node 24 · Bun |
| NestJS + NodeAdapter | 12.6.3 | Node 24 · Node 26 · Bun | Node 24 · Bun |
| ultimate-express | 2.2.4 | Node 24 · Node 26 | — |
| uWebSockets.js | 20.72.0 | Node 24 · Node 26 | — |

Runtimes: Node.js 24.22.3, Node.js 26.13.1 (Docker only), Bun 1.4.5. uWebSockets.js is a V8 addon and
cannot run on Bun. Details and per-implementation architecture: [docs/backends.md](docs/backends.md).

## The application: Order Lab

Public catalog with filtering/search/sorting/pagination, JWT login, customer area with data scoping,
order placement with integer-cent pricing rules (volume/tier/coupon discounts, shipping, VAT),
admin aggregation, RFC 9457 errors, request ids. In-memory deterministic dataset, no database.
See [docs/api-contract.md](docs/api-contract.md).

Business logic, schemas (Zod 4), auth and the error model live in [`shared/`](shared) and are reused
by every implementation; each framework owns routing, middleware/hooks/guards/DI, body parsing,
validation wiring, error mapping and server bootstrap — with its own idiomatic mechanisms
([docs/adding-a-backend.md](docs/adding-a-backend.md)).

## Quick start

Requirements: Node.js 24.22.3, pnpm 12, Bun 1.4.5 (native runs), Docker (container runs).

```bash
pnpm install
pnpm build && pnpm typecheck && pnpm test:unit

# run any implementation (same compiled JavaScript on every runtime)
(cd backend-fastify && PORT=3000 node dist/server.js)
(cd backend-hono && PORT=3000 bun dist/server.js)
(cd backend-nestjs-node && PORT=3000 node dist/backend-nestjs-node/src/main.js)

# functional verification against a freshly started server
TARGET_URL=http://127.0.0.1:3000 pnpm test:contract             # 74 black-box tests
pnpm test:equivalence --target http://127.0.0.1:3000             # 4 038 responses vs the golden transcript

# one load run (closed model; add --rate 5000 for the open model)
pnpm loadgen --target http://127.0.0.1:3000 --scenario mixed --connections 64 --warmup 10 --duration 30
```

## Running the study

```bash
pnpm bench --plan bench/plans/smoke-all.json   --out results/<id>   # ≈ 25 min, every target, infrastructure check
pnpm bench --plan bench/plans/full-docker.json --out results/<id>   # ≈ 6.5 h, primary study
pnpm bench --plan bench/plans/full-native.json --out results/<id>   # ≈ 1 h, secondary native study
pnpm metrics:static --backend all --out results/<id>
pnpm report results/<id>
```

See [docs/running-the-study.md](docs/running-the-study.md) (night-run checklist, `--resume`,
Linux/AMD orchestration) and [docs/methodology.md](docs/methodology.md).

## Repository layout

```
shared/              framework-agnostic domain: dataset, pricing, auth, schemas, errors
backend-*/           12 implementations (each with its own README)
nestjs-app/          NestJS application shared by the three NestJS adapter backends
bench/src/contract   black-box contract tests (node:test)
bench/src/equivalence  differential response check against bench/fixtures/equivalence-golden.ndjson
bench/src/loadgen    load generator (closed & open model, HdrHistogram, per-endpoint stats)
bench/src/harness    orchestration: native/Docker targets, phase-synchronised CPU/RSS sampling, resume
bench/src/report     aggregation → summary.md / summary.json (validity flags, stability, static metrics)
bench/src/metrics    static metrics (LOC, dependencies, install and image size, build time)
bench/plans/         smoke-all, ready-check, full-docker, full-native, pilot (methodology validation); amd/ (Linux study)
docker/              one multi-target backend Dockerfile (node24 | node26 | bun) + load generator image
results/             raw run records, environment snapshots, summaries, analysis (2026-12-01-m4max: Mac Studio M4 Max)
docs/                contract, methodology, implementations, running the study, implementation guide, AMD study plan
```

## Methodology in one paragraph

Fresh process per run; warm-up then a fixed measurement window (warm-up convergence verified per target); closed
model for saturation throughput and open model (coordinated-omission corrected) for latency and CPU
cost at a fixed load; server CPU time and RSS sampled exactly at the load generator's phase markers;
interleaved repetitions; medians with between-run and within-run variation and explicit validity
flags; contract tests and a full response-equivalence check before every target. Docker (Linux) is
the primary environment; native macOS is a secondary view (its loopback path caps a single-process
server at ≈ 47k req/s). Results are only compared within one environment.
