# NestJS: Express adapter vs. Fastify adapter: throughput, CPU, latency and memory

**Question.** Is switching a NestJS application from the Express adapter to the Fastify adapter worth it?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **NestJS + Fastify with NestJS + Express** on the same runtime and machine.

## Short answer

- NestJS + Fastify delivers more throughput than NestJS + Express on every runtime and on both platforms: +8.7 % to +18 % (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, NestJS + Fastify relative to NestJS + Express (negative = cheaper): Node.js 24 −8.0 % / −7.2 %; Node.js 26 −6.3 % / −12 %; Bun −6.8 % / −4.4 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), NestJS + Fastify relative to NestJS + Express: Node.js 24 +16 % / +18 %; Node.js 26 +12 % / +25 %; Bun +12 % / +17 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | NestJS + Express, req/s | NestJS + Fastify, req/s | NestJS + Fastify vs. NestJS + Express | CPU µs/request (NestJS + Express / NestJS + Fastify) | CPU change | p99 @5k, ms (NestJS + Express / NestJS + Fastify) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 24,449 (0.8 %) | 27,442 (2.1 %) | +12 % (NestJS + Fastify better) | 63.1 / 58.1 | −8.0 % (NestJS + Fastify better) | 0.73 / 0.66 |
| Apple M4 Max | Node.js 26 | 26,474 (1.5 %) | 29,303 (1.1 %) | +11 % (NestJS + Fastify better) | 59.5 / 55.7 | −6.3 % (NestJS + Fastify better) | 0.64 / 0.68 |
| Apple M4 Max | Bun | 32,247 (0.8 %) | 35,057 (0.2 %) | +8.7 % (NestJS + Fastify better) | 53.5 / 49.8 | −6.8 % (NestJS + Fastify better) | 0.57 / 0.58 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 10,445 (0.7 %) | 11,813 (1.6 %) | +13 % (NestJS + Fastify better) | 122.5 / 113.7 | −7.2 % (NestJS + Fastify better) | 1.70 / 1.52 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 11,105 (1.3 %) | 13,105 (0.9 %) | +18 % (NestJS + Fastify better) | 116.9 / 102.9 | −12 % (NestJS + Fastify better) | 1.33 / 1.34 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 12,919 (0.6 %) | 14,539 (1.4 %) | +13 % (NestJS + Fastify better) | 105.1 / 100.4 | −4.4 % (within ±5 %) | 1.87 / 1.73 |

![NestJS + Fastify relative to NestJS + Express](charts/nestjs-express-vs-fastify-adapter.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

NestJS + Fastify throughput as a share of NestJS + Express on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 1.20 | 1.18 | 1.21 | 1.10 | 1.16 |
| Apple M4 Max | Node.js 26 | 1.23 | 1.19 | 1.16 | 1.22 | 1.12 |
| Apple M4 Max | Bun | 1.06 | 1.06 | 1.08 | 1.12 | 1.12 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 1.21 | 1.20 | 1.23 | 1.20 | 1.18 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 1.36 | 1.39 | 1.22 | 1.25 | 1.25 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 1.12 | 1.10 | 1.14 | 1.12 | 1.17 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | NestJS + Express @5k p50 / p99 / p99.9, ms | NestJS + Fastify @5k | NestJS + Express @70 % p99 / p99.9, ms | NestJS + Fastify @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.08 / 0.73 / 1.03 | 0.07 / 0.66 / 0.97 | 1.62 / 16.18 | 1.48 / 4.71 |
| Apple M4 Max | Node.js 26 | 0.08 / 0.64 / 0.90 | 0.07 / 0.68 / 1.08 | 1.38 / 4.23 | 1.76 / 4.53 |
| Apple M4 Max | Bun | 0.07 / 0.57 / 1.09 | 0.06 / 0.58 / 1.05 | 1.78 / 7.86 | 1.81 / 5.44 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.15 / 1.70 / 9.90 | 0.13 / 1.52 / 3.09 | 3.64 / 11.59 | 3.97 / 9.97 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.14 / 1.33 / 4.89 | 0.13 / 1.34 / 6.96 | 3.55 / 22.81 | 5.12 / 21.26 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.14 / 1.87 / 7.64 | 0.12 / 1.73 / 3.98 | 4.84 / 17.83 | 5.17 / 12.39 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (NestJS + Express / NestJS + Fastify) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 117 / 119 | 176 / 185 | 247 / 260 |
| Apple M4 Max | Node.js 26 | 115 / 115 | 161 / 168 | 241 / 252 |
| Apple M4 Max | Bun | 85 / 87 | 165 / 171 | 193 / 211 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 117 / 120 | 166 / 173 | 517 / 540 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 114 / 117 | 152 / 156 | 516 / 530 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 83 / 85 | 156 / 160 | 381 / 419 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | NestJS + Express, req/s | NestJS + Fastify, req/s | NestJS + Fastify vs. NestJS + Express (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Node.js 24 | 20,262 | 22,451 | +11 % (NestJS + Fastify better) | +12 % (NestJS + Fastify better) |
| Apple M4 Max | native macOS | Bun | 24,619 | 25,870 | +5.1 % (NestJS + Fastify better) | +8.2 % (NestJS + Fastify better) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 11,671 | 13,579 | +16 % (NestJS + Fastify better) | +23 % (NestJS + Fastify better) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 14,294 | 15,937 | +11 % (NestJS + Fastify better) | +23 % (NestJS + Fastify better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| NestJS + Express | 23 + 384 shared | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-express@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 96 | 15.3 |
| NestJS + Fastify | 38 + 384 shared | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-fastify@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 150 | 24.1 |

## Context

- NestJS 12.6.3 with `@nestjs/platform-express` — the same NestJS application module as the other two NestJS variants.
- NestJS 12.6.3 with `@nestjs/platform-fastify` — the same NestJS application module; routing and validation are done by NestJS.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [nestjs-express@node24-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@node24-docker/), [nestjs-fastify@node24-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@node24-docker/), [nestjs-express@node26-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@node26-docker/), [nestjs-fastify@node26-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@node26-docker/), [nestjs-express@bun-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@bun-docker/), [nestjs-fastify@bun-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [nestjs-express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@node24-docker/), [nestjs-fastify@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@node24-docker/), [nestjs-express@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@node26-docker/), [nestjs-fastify@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@node26-docker/), [nestjs-express@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@bun-docker/), [nestjs-fastify@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
