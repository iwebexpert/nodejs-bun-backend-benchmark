# NestJS vs. Express: throughput, CPU, latency and memory

**Question.** What does NestJS add on top of Express?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **NestJS + Express with Express** on the same runtime and machine.

## Short answer

- NestJS + Express has lower median throughput than Express on every runtime and on both platforms (−18 % to −4.0 %), but only 4 of 6 differences exceed the ±5 % interpretation threshold (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, NestJS + Express relative to Express (negative = cheaper): Node.js 24 +13 % / +16 %; Node.js 26 +8.4 % / +15 %; Bun +11 % / +16 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), NestJS + Express relative to Express: Node.js 24 −14 % / −21 %; Node.js 26 −21 % / −24 %; Bun −21 % / −27 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Express, req/s | NestJS + Express, req/s | NestJS + Express vs. Express | CPU µs/request (Express / NestJS + Express) | CPU change | p99 @5k, ms (Express / NestJS + Express) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 25,760 (1.7 %) | 24,449 (0.8 %) | −5.1 % (NestJS + Express worse) | 55.9 / 63.1 | +13 % (NestJS + Express worse) | 0.62 / 0.73 |
| Apple M4 Max | Node.js 26 | 27,661 (0.8 %) | 26,474 (1.5 %) | −4.3 % (within ±5 %) | 54.8 / 59.5 | +8.4 % (NestJS + Express worse) | 0.63 / 0.64 |
| Apple M4 Max | Bun | 33,591 (1.1 %) | 32,247 (0.8 %) | −4.0 % (within ±5 %) | 48.0 / 53.5 | +11 % (NestJS + Express worse) | 0.53 / 0.57 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 12,789 (0.7 %) | 10,445 (0.7 %) | −18 % (NestJS + Express worse) | 105.5 / 122.5 | +16 % (NestJS + Express worse) | 1.14 / 1.70 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 13,579 (0.5 %) | 11,105 (1.3 %) | −18 % (NestJS + Express worse) | 101.5 / 116.9 | +15 % (NestJS + Express worse) | 1.22 / 1.33 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 15,765 (0.9 %) | 12,919 (0.6 %) | −18 % (NestJS + Express worse) | 90.3 / 105.1 | +16 % (NestJS + Express worse) | 1.46 / 1.87 |

![NestJS + Express relative to Express](charts/nestjs-vs-express.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

NestJS + Express throughput as a share of Express on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.85 | 0.76 | 0.84 | 0.84 | 0.86 |
| Apple M4 Max | Node.js 26 | 0.84 | 0.74 | 0.89 | 0.81 | 0.79 |
| Apple M4 Max | Bun | 0.83 | 0.80 | 0.91 | 0.81 | 0.79 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.74 | 0.67 | 0.82 | 0.77 | 0.79 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.72 | 0.59 | 0.82 | 0.76 | 0.76 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.79 | 0.74 | 0.86 | 0.70 | 0.73 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Express @5k p50 / p99 / p99.9, ms | NestJS + Express @5k | Express @70 % p99 / p99.9, ms | NestJS + Express @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.07 / 0.62 / 0.82 | 0.08 / 0.73 / 1.03 | 1.05 / 2.80 | 1.62 / 16.18 |
| Apple M4 Max | Node.js 26 | 0.07 / 0.63 / 0.86 | 0.08 / 0.64 / 0.90 | 1.11 / 3.67 | 1.38 / 4.23 |
| Apple M4 Max | Bun | 0.06 / 0.53 / 1.55 | 0.07 / 0.57 / 1.09 | 1.30 / 3.08 | 1.78 / 7.86 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.13 / 1.14 / 1.90 | 0.15 / 1.70 / 9.90 | 3.01 / 7.95 | 3.64 / 11.59 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.12 / 1.22 / 2.27 | 0.14 / 1.33 / 4.89 | 2.42 / 5.37 | 3.55 / 22.81 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.11 / 1.46 / 2.60 | 0.14 / 1.87 / 7.64 | 4.20 / 8.66 | 4.84 / 17.83 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Express / NestJS + Express) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 95 / 117 | 145 / 176 | 157 / 247 |
| Apple M4 Max | Node.js 26 | 97 / 115 | 133 / 161 | 147 / 241 |
| Apple M4 Max | Bun | 66 / 85 | 135 / 165 | 133 / 193 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 97 / 117 | 138 / 166 | 335 / 517 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 97 / 114 | 127 / 152 | 319 / 516 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 64 / 83 | 127 / 156 | 281 / 381 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Express, req/s | NestJS + Express, req/s | NestJS + Express vs. Express (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Node.js 24 | 22,254 | 20,262 | −9.0 % (NestJS + Express worse) | −11 % (NestJS + Express worse) |
| Apple M4 Max | native macOS | Bun | 27,279 | 24,619 | −9.8 % (NestJS + Express worse) | −12 % (NestJS + Express worse) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 13,971 | 11,671 | −16 % (NestJS + Express worse) | −23 % (NestJS + Express worse) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 17,572 | 14,294 | −19 % (NestJS + Express worse) | −29 % (NestJS + Express worse) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Express | 171 | express@5.3.0 | 66 | 8.1 |
| NestJS + Express | 23 + 384 shared | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-express@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 96 | 15.3 |

## Context

- Express 5.3.0 (router 2.3.0) — middleware chain, `express.json` body parser per route, error-handling middleware.
- NestJS 12.6.3 with `@nestjs/platform-express` — the same NestJS application module as the other two NestJS variants.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [express@node24-docker](../results/2026-12-01-m4max/docker/runs/express@node24-docker/), [nestjs-express@node24-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@node24-docker/), [express@node26-docker](../results/2026-12-01-m4max/docker/runs/express@node26-docker/), [nestjs-express@node26-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@node26-docker/), [express@bun-docker](../results/2026-12-01-m4max/docker/runs/express@bun-docker/), [nestjs-express@bun-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node24-docker/), [nestjs-express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@node24-docker/), [express@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node26-docker/), [nestjs-express@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@node26-docker/), [express@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@bun-docker/), [nestjs-express@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
