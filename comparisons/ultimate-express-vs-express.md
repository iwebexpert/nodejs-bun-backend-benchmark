# ultimate-express vs. Express: throughput, CPU, latency and memory

**Question.** Is ultimate-express a drop-in speed-up for an Express application?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26. Values compare **ultimate-express with Express** on the same runtime and machine.

## Short answer

- ultimate-express delivers more throughput than Express on every runtime and on both platforms: +5.9 % to +29 % (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, ultimate-express relative to Express (negative = cheaper): Node.js 24 0.0 % / −7.6 %; Node.js 26 +11 % / +9.3 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), ultimate-express relative to Express: Node.js 24 +15 % / +20 %; Node.js 26 +14 % / +13 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Express, req/s | ultimate-express, req/s | ultimate-express vs. Express | CPU µs/request (Express / ultimate-express) | CPU change | p99 @5k, ms (Express / ultimate-express) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 25,760 (1.7 %) | 33,282 (4.7 %) | +29 % (ultimate-express better) | 55.9 / 55.9 | 0.0 % (within ±5 %) | 0.62 / 0.88 |
| Apple M4 Max | Node.js 26 | 27,661 (0.8 %) | 31,773 (0.9 %) | +15 % (ultimate-express better) | 54.8 / 60.7 | +11 % (ultimate-express worse) | 0.63 / 0.85 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 12,789 (0.7 %) | 14,963 (5.6 %) | +17 % (ultimate-express better) | 105.5 / 97.5 | −7.6 % (ultimate-express better) | 1.14 / 1.65 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 13,579 (0.5 %) | 14,379 (0.7 %) | +5.9 % (ultimate-express better) | 101.5 / 111.0 | +9.3 % (ultimate-express worse) | 1.22 / 2.60 |

![ultimate-express relative to Express](charts/ultimate-express-vs-express.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

ultimate-express throughput as a share of Express on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 1.70 | 1.20 | 1.22 | 1.26 | 1.15 |
| Apple M4 Max | Node.js 26 | 1.24 | 1.12 | 1.06 | 1.21 | 1.14 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 1.15 | 1.59 | 1.43 | 1.67 | 1.20 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 1.05 | 1.20 | 1.07 | 1.28 | 1.13 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Express @5k p50 / p99 / p99.9, ms | ultimate-express @5k | Express @70 % p99 / p99.9, ms | ultimate-express @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.07 / 0.62 / 0.82 | 0.07 / 0.88 / 1.76 | 1.05 / 2.80 | 2.58 / 7.22 |
| Apple M4 Max | Node.js 26 | 0.07 / 0.63 / 0.86 | 0.07 / 0.85 / 1.86 | 1.11 / 3.67 | 2.42 / 6.20 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.13 / 1.14 / 1.90 | 0.12 / 1.65 / 4.72 | 3.01 / 7.95 | 7.04 / 20.93 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.12 / 1.22 / 2.27 | 0.14 / 2.60 / 10.55 | 2.42 / 5.37 | 11.04 / 19.93 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Express / ultimate-express) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 95 / 100 | 145 / 142 | 157 / 145 |
| Apple M4 Max | Node.js 26 | 97 / 98 | 133 / 125 | 147 / 141 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 97 / 102 | 138 / 142 | 335 / 312 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 97 / 98 | 127 / 122 | 319 / 312 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Express, req/s | ultimate-express, req/s | ultimate-express vs. Express (mixed) | orders write |
|---|---|---|---|---|---|---|
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 13,971 | 16,431 | +18 % (ultimate-express better) | +27 % (ultimate-express better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Express | 171 | express@5.3.0 | 66 | 8.1 |
| ultimate-express | 158 | ultimate-express@2.2.4 | 63 | 101.2 |

## Context

- Express 5.3.0 (router 2.3.0) — middleware chain, `express.json` body parser per route, error-handling middleware.
- ultimate-express 2.2.4 — an Express-compatible API on top of uWebSockets.js; it uses the same source files as the Express implementation; not available on Bun.
- ultimate-express showed bimodal throughput on Node.js 24 on both platforms (the least stable configuration of both studies) and a regression on Node.js 26 that correlates with more frequent mark-compact GC cycles; see the [AMD report § 8.3](../results/2026-12-02-amd-ryzen/REPORT.md#83-ultimate-express-slower-on-nodejs-26).

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [express@node24-docker](../results/2026-12-01-m4max/docker/runs/express@node24-docker/), [ultimate-express@node24-docker](../results/2026-12-01-m4max/docker/runs/ultimate-express@node24-docker/), [express@node26-docker](../results/2026-12-01-m4max/docker/runs/express@node26-docker/), [ultimate-express@node26-docker](../results/2026-12-01-m4max/docker/runs/ultimate-express@node26-docker/)
- AMD Ryzen 7 H 255 (KVM): [express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node24-docker/), [ultimate-express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/ultimate-express@node24-docker/), [express@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node26-docker/), [ultimate-express@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/ultimate-express@node26-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
