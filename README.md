# nodejs-bun-backend-benchmark

**A reproducible performance study of 12 TypeScript HTTP backends on Node.js 24, Node.js 26 and Bun — measured on Apple M4 Max (ARM64) and AMD Ryzen 7 H 255 (x86-64).**

Express, Fastify, Hono, Elysia, h3, NestJS with three HTTP adapters, ultimate-express, uWebSockets.js, and minimal baselines on `node:http` and `Bun.serve` all implement the same realistic REST API. Every implementation passes the same 74 contract tests and returns equivalent responses to 4,038 recorded requests before a single request is measured. The study then measures throughput, CPU per request, latency at equal load and near saturation, memory, cold start and implementation footprint — and repeats the whole matrix on a second hardware platform to see which conclusions survive.

This is not a "hello world" leaderboard. The goal is to show **what an HTTP abstraction costs, how much the runtime matters, and which differences are large enough to matter** for real backend decisions.

| Scale | |
|---|---|
| Implementations × runtimes × environments | **100 configurations** (47 on Apple M4 Max, 53 on AMD Ryzen 7 H 255) |
| Load-harness runs | **990 main runs** (1,040 including ready-check, calibration, drift sentinels and load curves) |
| Requests in measurement windows | **608.9 million** in the main series (626.7 million including auxiliary runs), 0 errors |
| Functional verification | 7,400 contract-test executions, 403,800 responses compared with the golden transcript, 500 cold starts |
| Diagnostics | 27 profiler / GC-tracing / heap experiments and 5 runtime-flag intervention runs (separate from the comparison tables) |

Exact definitions and per-study numbers: [results/STATISTICS.md](results/STATISTICS.md).

## Key findings

All numbers are measured on one server process with 2 vCPUs (Docker unless stated otherwise), on a CPU-bound in-memory workload. Differences below ±5 % are treated as not distinguishable — a practical threshold, not a formal equivalence test.

1. **Results transfer between platforms in order, not in magnitude.** The ranking of the 32 Docker configurations is almost the same on both machines (Spearman ρ = 0.96), while the x86 KVM guest delivers about 45 % of the M4 Max throughput. → [Apple M4 Max vs. AMD Ryzen](comparisons/apple-m4-max-vs-amd-ryzen.md)
2. **Bun is faster than Node.js on identical code** — ×1.22–1.65 (M4 Max) and ×1.17–1.76 (Ryzen), with 9–34 % less CPU per request. The gain depends on the framework: ×1.2–1.3 for code on Bun's `node:http` compatibility layer (Express, Fastify, NestJS), ×1.6–1.8 for Web-standard frameworks on native `Bun.serve` (Hono, Elysia). → [Node.js vs. Bun](comparisons/node-vs-bun.md)
3. **Node.js 26 is slightly faster than Node.js 24** (×1.01–1.11) for 10 of 11 implementations and uses less peak memory for all 11 on both platforms. The exception is ultimate-express (×0.95–0.96). → [Node.js 24 vs. Node.js 26](comparisons/node24-vs-node26.md)
4. **Fastify matches a minimal hand-written `node:http` layer in throughput** — within ±2.4 % on every runtime and both platforms. CPU per request at 5,000 req/s is a separate measurement: −3.0…+5.7 % relative to `node:http` (the largest gap, on Node.js 26 on the M4 Max, is within the 6 % run-to-run variation of that measurement). That is not "zero overhead": it means Fastify costs about as much as the routing, serialisation and error handling you would otherwise write yourself. Express 5 costs 23–28 % of capacity. → [Express vs. Fastify](comparisons/express-vs-fastify.md)
5. **Elysia comes within 3–5 % of raw `Bun.serve`**; Hono within 9–14 %. → [Bun.serve vs. Elysia](comparisons/bun-serve-vs-elysia.md)
6. **NestJS is the most expensive abstraction:** −18…−39 % capacity relative to `node:http`; the NestJS layer itself adds +5…+29 µs of CPU per request on top of its HTTP adapter; ≈ 0.2–0.5 s container start. Among its adapters, NodeAdapter has the highest medians (its lead over the Fastify adapter is often within the noise); the Express adapter is 8–20 % slower. → [NestJS adapters](comparisons/nestjs-express-vs-node-adapter.md)
7. **A reproducible write-path anomaly:** Hono on Node.js handles `POST /orders` at about half the rate of `node:http` (−47…−59 %), but not on Bun; h3 is slow on writes on every runtime (−33…−46 %). Profiles point at Web-standard Request/body handling on Node.js — consistent with, not proof of, the cause. → [Express vs. Hono](comparisons/express-vs-hono.md), [AMD report § 8](results/2026-12-02-amd-ryzen/REPORT.md#8-anomalies-and-diagnostics)
8. **ultimate-express regresses on Node.js 26 and is bimodal on Node.js 24.** The slowdown correlates with ≈ 8× more mark-compact GC cycles; an intervention ruled out the obvious young-generation explanation; the exact mechanism is open. → [ultimate-express vs. Express](comparisons/ultimate-express-vs-express.md)
9. **Tail latency grows non-linearly near saturation:** p99 stays at 2–6 ms up to 70 % of a process's own maximum, reaches 13–22 ms at 85 % and 0.9–1.8 s at 95 % (open model, 4 configurations on the x86 guest; where the knee lies is specific to this setup, not a universal threshold). At 5,000 req/s, p99 ranged 0.48–0.88 ms across the 32 Docker configurations on the M4 Max and 1.08–2.60 ms on the Ryzen guest. → [cross-platform report § 7](results/comparison-m4max-vs-amd-ryzen/REPORT.md#7-latency-moderate-load-and-saturation)
10. **Docker vs. native flips sign between operating systems:** native macOS is 14–36 % *slower* than Docker Desktop (consistent with a per-request cost of the macOS network path in this setup), native Linux is 6–15 % *faster* than Docker on the same vCPUs. → [Docker vs. native](comparisons/docker-vs-native.md)

<p align="center"><img src="results/comparison-m4max-vs-amd-ryzen/charts/rank-stability.svg" alt="Relative throughput of 32 configurations on Apple M4 Max vs. AMD Ryzen 7 H 255" width="860"></p>

<p align="center"><img src="results/comparison-m4max-vs-amd-ryzen/charts/overhead-node24.svg" alt="Framework overhead relative to node:http on Node.js 24 on both platforms" width="860"></p>

<p align="center"><img src="results/comparison-m4max-vs-amd-ryzen/charts/bun-vs-node24.svg" alt="Bun vs. Node.js 24 throughput ratio per implementation on both platforms" width="860"></p>

<p align="center"><img src="results/comparison-m4max-vs-amd-ryzen/charts/load-curves.svg" alt="p99 latency vs. load near saturation" width="860"></p>

More charts: [cross-platform charts](results/comparison-m4max-vs-amd-ryzen/charts/) (CPU per request, NestJS adapters, Node.js 26, Bun-only overhead, Docker vs. native) and the per-study charts in [results/2026-12-01-m4max/analysis/charts/](results/2026-12-01-m4max/analysis/charts/) and [results/2026-12-02-amd-ryzen/analysis/charts/](results/2026-12-02-amd-ryzen/analysis/charts/).

## Reports and comparisons

| | |
|---|---|
| [Cross-platform report](results/comparison-m4max-vs-amd-ryzen/REPORT.md) | what holds on both platforms, what changes, confirmed and refuted hypotheses, practical recommendations, open questions |
| [Apple M4 Max report](results/2026-12-01-m4max/REPORT.md) | full results of the first study (macOS, Docker Desktop) |
| [AMD Ryzen 7 H 255 report](results/2026-12-02-amd-ryzen/REPORT.md) | full results of the second study (Linux KVM guest), anomaly diagnostics |
| [Focused comparisons](comparisons/README.md) | one page per question: Node.js vs. Bun, Express vs. Fastify, Hono vs. Elysia, NestJS adapters, Docker vs. native, a pairwise matrix of all implementations, … |
| [Statistics](results/STATISTICS.md) | unified counts of runs, requests and checks |

## Participants

| Implementation | Version | Docker | Native, macOS (M4 Max) | Native, Linux (Ryzen) |
|---|---|---|---|---|
| `node:http` (minimal hand-written layer) | Node.js built-in | Node.js 24 · 26 · Bun | Node.js 24 · Bun | Node.js 24 · Bun |
| `Bun.serve` | Bun 1.4.5 | Bun | Bun | Bun |
| uWebSockets.js | 20.72.0 | Node.js 24 · 26 | — | Node.js 24 |
| ultimate-express | 2.2.4 | Node.js 24 · 26 | — | Node.js 24 |
| Express | 5.3.0 | Node.js 24 · 26 · Bun | Node.js 24 · Bun | Node.js 24 · Bun |
| Fastify | 5.12.8 | Node.js 24 · 26 · Bun | Node.js 24 · Bun | Node.js 24 · Bun |
| Hono (+ @hono/node-server 2.1.11) | 4.13.23 | Node.js 24 · 26 · Bun | Node.js 24 · Bun | Node.js 24 · Bun |
| Elysia (+ @elysiajs/node 1.4.5) | 1.4.32 | Node.js 24 · 26 · Bun | — | Node.js 24 · Bun |
| h3 | 2.0.8 | Node.js 24 · 26 · Bun | — | Node.js 24 · Bun |
| NestJS + Express adapter | 12.6.3 | Node.js 24 · 26 · Bun | Node.js 24 · Bun | Node.js 24 · Bun |
| NestJS + Fastify adapter | 12.6.3 | Node.js 24 · 26 · Bun | Node.js 24 · Bun | Node.js 24 · Bun |
| NestJS + NodeAdapter | 12.6.3 | Node.js 24 · 26 · Bun | Node.js 24 · Bun | Node.js 24 · Bun |

Runtimes: **Node.js 24.22.3**, **Node.js 26.13.1** (Docker only, by design), **Bun 1.4.5**. uWebSockets.js (and therefore ultimate-express) is a V8 add-on and does not run on Bun. Shared dependencies: Zod 4.6.7, TypeScript 7.0.2, pnpm 12.23.0. Per-implementation architecture: [docs/backends.md](docs/backends.md).

## Platforms

| | Apple M4 Max | AMD Ryzen 7 H 255 |
|---|---|---|
| Machine | Mac Studio, 10 performance + 4 efficiency cores, 36 GiB | GMKtec mini PC, Zen 4, 8 cores / 16 threads, AVX-512 |
| OS | macOS 26.7.1 | Ubuntu 24.04.5 (kernel 6.8) as a **KVM guest** on Proxmox VE 9.2 — 14 vCPUs, 32 GiB, not bare metal |
| Docker | Docker Desktop (Linux VM), Engine 29.10.1 | Docker Engine 29.10.1 in the guest |
| Server / load generator | 2 vCPUs + 1 GiB / 6 vCPUs, 4 workers | same layout |
| Native environment | macOS, unpinned (secondary view) | Linux, pinned to the same vCPUs as Docker |

## Order Lab: the application every implementation builds

```mermaid
flowchart LR
  LG["Load generator<br/>undici · 4 workers · 64 connections<br/>closed and open model"] -->|HTTP/1.1| SRV
  subgraph SRV["One server process: framework × runtime"]
    HTTP["HTTP layer — differs per implementation<br/>routing · middleware/hooks/guards/DI ·<br/>body parsing · validation wiring · error mapping"]
    CORE["@nbb/shared — identical everywhere<br/>catalog · JWT auth · roles · pricing in integer cents ·<br/>orders · Zod schemas · RFC 9457 errors"]
    HTTP --> CORE
  end
  CT["74 contract tests"] -.->|before measuring| SRV
  EQ["Equivalence: 4,038 responses<br/>vs. golden transcript"] -.->|before measuring| SRV
```

A public catalogue with filtering, search, sorting and pagination; JWT login; a customer area with data scoping; order placement with integer-cent pricing rules (volume, tier and coupon discounts, shipping, VAT); admin aggregation; RFC 9457 problem responses and request ids. The dataset is deterministic and in memory — there is no database, so the study isolates the HTTP layer and the runtime. Contract: [docs/api-contract.md](docs/api-contract.md).

The primary **mixed** workload: 25 % product list, 15 % product detail, 10 % `GET /me`, 15 % order list, 10 % order detail, 12 % create order, 3 % invalid order (400), 2 % foreign order (404), 2 % unknown product (404), 2 % anonymous (401), 2 % login, 1 % admin stats, 1 % admin forbidden (403). Five endpoint classes (health, auth, catalog, orders read, orders write) are also measured separately.

## Method in brief

- **Functional equivalence first.** Every configuration runs the 74 black-box contract tests and replays 4,038 recorded requests, comparing status, relevant headers and a hash of the canonical JSON body with a golden transcript. Nothing is measured until both pass.
- **Isolation.** One server process per run, started fresh; 2 vCPUs and 1 GiB in Docker; the load generator on separate vCPUs.
- **Two load models.** Closed model (64 connections) for the maximum throughput of one process; open model (constant arrival rate, coordinated-omission corrected) at an equal 5,000 req/s for latency and CPU per request, and at 70 % of each configuration's own maximum for behaviour near saturation.
- **Server-side cost.** CPU time and RSS of the server process are sampled at the load generator's phase markers.
- **Repetitions and validity.** Interleaved, shuffled repetitions; medians with between-run CV; per-second warm-up and drift checks; automatic extra repetitions for unstable groups; explicit invalidity rules (errors, unfinished requests, generator saturation in the closed model, dispatch lag in the open model, hypervisor steal on the x86 guest).
- **Separation of evidence.** Reports label every statement as measured, interpretation or hypothesis; profilers and GC tracing are diagnostic experiments kept out of the comparison tables.

Full method: [docs/methodology.md](docs/methodology.md). Platform-specific design and interpretation rules for the second study: [docs/amd-study-plan.md](docs/amd-study-plan.md).

## Practical guidance (short version)

Measured on a CPU-bound in-memory API; ecosystem, maturity and database behaviour were not measured. Full table with caveats: [cross-platform report § 12](results/comparison-m4max-vs-amd-ryzen/REPORT.md#12-practical-recommendations).

| If you are building… | Consider | Why (measured) |
|---|---|---|
| a typical REST/JSON API on Node.js | **Fastify** | matches a hand-written HTTP layer in throughput (CPU per request −3…+6 %); Express 5 costs about a quarter of capacity |
| a large modular application | **NestJS + NodeAdapter** or **NestJS + Fastify** | 8–20 % more capacity than NestJS + Express with identical application code |
| a service on Bun | **Elysia** or **Hono** | within 3–14 % of raw `Bun.serve` |
| a proxy, gateway or hot path | **uWebSockets.js** or **Bun.serve** | lowest CPU per request on both platforms |
| serverless / scale-to-zero, small memory budgets | **Bun + Bun.serve, Hono or h3** | fastest cold start, 52–56 MiB idle RSS |
| an existing Express application | Fastify, or run it on **Bun** | Express on Bun: ×1.23–1.30 without code changes (if your packages are compatible) |

The framework matters most near CPU saturation and for infrastructure cost. At a moderate 5,000 req/s, p99 differed between implementations by tenths of a millisecond on the M4 Max (0.48–0.88 ms) and by up to ≈ 1.5 ms on the Ryzen guest (1.08–2.60 ms) — less than the architecture, team experience and the database usually contribute.

## Limitations

- **One process, CPU-bound, in-memory.** No database, cache or external services; no clustering. With real I/O the HTTP layer is a smaller share of the request time — the next study adds PostgreSQL, drivers, ORMs and query builders.
- **Two machines, two kinds of virtualisation.** Docker on macOS runs in a VM; the x86 machine is a KVM guest without host-level vCPU pinning, so SMT contention is possible even though steal was ≈ 0. Differences between the platforms cannot be attributed to the processors alone.
- **Not a formal equivalence test.** Differences below ±5 % are reported as indistinguishable; endpoint classes and the x86 fixed-rate runs are single repetitions; tail latencies at 70 % load are noisy.
- **Diagnostics are not proofs.** CPU profiles and GC traces show where time goes under a profiler; causal claims would need interventions that change the implementations, which this study deliberately avoids.
- **Provenance gaps are documented rather than hidden:** the M4 Max study ran before the first commit; the x86 run lacks an automatically recorded commit SHA; Bun builds differ between the macOS host and Linux. See [docs/reproducibility.md](docs/reproducibility.md).

## Reproducing

Requirements: Node.js 24.22.3, pnpm 12.23.0, Bun 1.4.5 (native runs), Docker (container runs). Node.js 26 runs only inside the Docker images.

```bash
pnpm install --frozen-lockfile
pnpm build && pnpm typecheck && pnpm test:unit

# any implementation starts from the repository root; the same compiled JavaScript runs on every runtime:
#   PORT=3000 node backend-fastify/dist/server.js
#   PORT=3000 bun backend-hono/dist/server.js
#   PORT=3000 node backend-nestjs-node/dist/backend-nestjs-node/src/main.js

# functional verification: each check needs its own freshly started server,
# because the contract tests create orders and change the application state
PORT=3000 node backend-fastify/dist/server.js & SERVER=$!
until curl -sf http://127.0.0.1:3000/health > /dev/null; do sleep 0.2; done
TARGET_URL=http://127.0.0.1:3000 pnpm test:contract            # 74 black-box tests
kill $SERVER; wait $SERVER 2> /dev/null

PORT=3000 node backend-fastify/dist/server.js & SERVER=$!
until curl -sf http://127.0.0.1:3000/health > /dev/null; do sleep 0.2; done
pnpm test:equivalence --target http://127.0.0.1:3000            # 4,038 responses vs. the golden transcript
kill $SERVER; wait $SERVER 2> /dev/null

# a single load run, again on a freshly started server (closed model; add --rate 5000 for the open model)
PORT=3000 node backend-fastify/dist/server.js & SERVER=$!
until curl -sf http://127.0.0.1:3000/health > /dev/null; do sleep 0.2; done
pnpm loadgen --target http://127.0.0.1:3000 --scenario mixed --connections 64 --warmup 10 --duration 30
kill $SERVER; wait $SERVER 2> /dev/null

# regenerate every table, chart, comparison page and statistic from the stored raw data
pnpm report:all
```

Full studies: `pnpm bench --plan bench/plans/full-docker.json --out results/<id>` (macOS plans) or the unattended orchestrator — `node bench/src/study/run-study.ts` on macOS, `bench/scripts/study-linux.sh start <id>` on Linux with the profile in [bench/study-profiles/](bench/study-profiles/). See [docs/running-the-study.md](docs/running-the-study.md) and [docs/reproducibility.md](docs/reproducibility.md) (exact versions, image digests, source revisions and every known deviation).

## Repository layout

```
shared/                  framework-agnostic Order Lab domain: dataset, pricing, auth, schemas, errors
backend-*/               the 12 implementations (each with its own README)
nestjs-app/              NestJS application shared by the three NestJS adapter backends
bench/src/contract/      black-box contract tests (node:test)
bench/src/equivalence/   differential response check against bench/fixtures/equivalence-golden.ndjson
bench/src/loadgen/       load generator (closed and open model, HdrHistogram, per-endpoint statistics)
bench/src/harness/       runs: native and Docker targets, CPU/RSS sampling, image lock, steal control, resume
bench/src/study/         unattended orchestrator (profiles for macOS and Linux)
bench/src/diag/          diagnostic experiments (CPU profiles, GC tracing, heap configuration)
bench/src/report/        summaries, analysis tables and charts, cross-study comparison, comparison pages, statistics
bench/plans/             measurement plans (amd/ for the Linux study)
docker/                  multi-target backend Dockerfile (node24 | node26 | bun), load generator image, pinned base images
results/                 raw run records, environment snapshots, summaries, generated analysis and reports
comparisons/             focused comparison pages generated from the results
docs/                    API contract, methodology, implementations, running the study, reproducibility, AMD study plan
```

## Author

An independent study by **Igor Filimonov**. Corrections and reproductions on other hardware are welcome — please open an issue with your environment description and the generated `summary.md`.

## License

The repository contains two kinds of material under two licenses:

| Material | License |
|---|---|
| Source code, scripts, configuration and test fixtures: `backend-*/`, `shared/`, `nestjs-app/`, `bench/`, `docker/` and the build files in the repository root | [MIT](LICENSE) |
| Research results and their presentation: `results/` (raw measurement records, logs, environment metadata, diagnostics, summaries, generated tables, charts and reports), `comparisons/`, `docs/` and the text and figures of this README | [CC BY 4.0](LICENSE-CC-BY-4.0) |

Commands and code snippets in the documentation may also be used under the MIT License. When you reuse reports, charts or data, give credit — for example “Igor Filimonov, *nodejs-bun-backend-benchmark* (2026), CC BY 4.0” — link to the license and indicate whether you made changes.

Both licenses cover only material created for this project. Third-party software used by the study — the npm packages pinned in `pnpm-lock.yaml`, uWebSockets.js, Node.js, Bun and the Docker base images — is not part of this repository and remains under its own licenses. Names of frameworks, runtimes, hardware and services are trademarks of their respective owners.
