# NestJS: Express adapter vs. NodeAdapter: throughput, CPU, latency and memory

**Question.** How much does NestJS gain by moving from the Express adapter to NodeAdapter?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **NestJS + NodeAdapter with NestJS + Express** on the same runtime and machine.

## Short answer

- NestJS + NodeAdapter delivers more throughput than NestJS + Express on every runtime and on both platforms: +12 % to +20 % (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, NestJS + NodeAdapter relative to NestJS + Express (negative = cheaper): Node.js 24 −9.0 % / −12 %; Node.js 26 −7.3 % / −11 %; Bun −8.2 % / −8.2 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), NestJS + NodeAdapter relative to NestJS + Express: Node.js 24 +14 % / +21 %; Node.js 26 +16 % / +29 %; Bun +22 % / +28 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | NestJS + Express, req/s | NestJS + NodeAdapter, req/s | NestJS + NodeAdapter vs. NestJS + Express | CPU µs/request (NestJS + Express / NestJS + NodeAdapter) | CPU change | p99 @5k, ms (NestJS + Express / NestJS + NodeAdapter) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 24,449 (0.8 %) | 28,042 (2.4 %) | +15 % (NestJS + NodeAdapter better) | 63.1 / 57.4 | −9.0 % (NestJS + NodeAdapter better) | 0.73 / 0.74 |
| Apple M4 Max | Node.js 26 | 26,474 (1.5 %) | 29,701 (0.6 %) | +12 % (NestJS + NodeAdapter better) | 59.5 / 55.1 | −7.3 % (NestJS + NodeAdapter better) | 0.64 / 0.66 |
| Apple M4 Max | Bun | 32,247 (0.8 %) | 36,782 (0.6 %) | +14 % (NestJS + NodeAdapter better) | 53.5 / 49.1 | −8.2 % (NestJS + NodeAdapter better) | 0.57 / 0.55 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 10,445 (0.7 %) | 12,255 (1.4 %) | +17 % (NestJS + NodeAdapter better) | 122.5 / 107.2 | −12 % (NestJS + NodeAdapter better) | 1.70 / 1.32 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 11,105 (1.3 %) | 13,305 (3.1 %) | +20 % (NestJS + NodeAdapter better) | 116.9 / 103.9 | −11 % (NestJS + NodeAdapter better) | 1.33 / 1.35 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 12,919 (0.6 %) | 15,554 (0.9 %) | +20 % (NestJS + NodeAdapter better) | 105.1 / 96.5 | −8.2 % (NestJS + NodeAdapter better) | 1.87 / 1.75 |

![NestJS + NodeAdapter relative to NestJS + Express](charts/nestjs-express-vs-node-adapter.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

NestJS + NodeAdapter throughput as a share of NestJS + Express on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 1.28 | 1.20 | 1.12 | 1.22 | 1.14 |
| Apple M4 Max | Node.js 26 | 1.23 | 1.21 | 1.16 | 1.23 | 1.16 |
| Apple M4 Max | Bun | 1.19 | 1.13 | 1.12 | 1.18 | 1.22 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 1.41 | 1.28 | 1.26 | 1.27 | 1.21 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 1.47 | 1.55 | 1.33 | 1.20 | 1.29 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 1.28 | 1.23 | 1.25 | 1.23 | 1.28 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | NestJS + Express @5k p50 / p99 / p99.9, ms | NestJS + NodeAdapter @5k | NestJS + Express @70 % p99 / p99.9, ms | NestJS + NodeAdapter @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.08 / 0.73 / 1.03 | 0.07 / 0.74 / 1.00 | 1.62 / 16.18 | 1.69 / 12.03 |
| Apple M4 Max | Node.js 26 | 0.08 / 0.64 / 0.90 | 0.07 / 0.66 / 1.03 | 1.38 / 4.23 | 1.68 / 4.76 |
| Apple M4 Max | Bun | 0.07 / 0.57 / 1.09 | 0.06 / 0.55 / 1.03 | 1.78 / 7.86 | 1.70 / 5.40 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.15 / 1.70 / 9.90 | 0.14 / 1.32 / 6.36 | 3.64 / 11.59 | 3.83 / 17.43 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.14 / 1.33 / 4.89 | 0.12 / 1.35 / 5.04 | 3.55 / 22.81 | 4.06 / 18.16 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.14 / 1.87 / 7.64 | 0.12 / 1.75 / 3.70 | 4.84 / 17.83 | 4.82 / 9.54 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (NestJS + Express / NestJS + NodeAdapter) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 117 / 118 | 176 / 181 | 247 / 244 |
| Apple M4 Max | Node.js 26 | 115 / 116 | 161 / 157 | 241 / 238 |
| Apple M4 Max | Bun | 85 / 85 | 165 / 163 | 193 / 184 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 117 / 118 | 166 / 167 | 517 / 519 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 114 / 115 | 152 / 150 | 516 / 505 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 83 / 83 | 156 / 157 | 381 / 379 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | NestJS + Express, req/s | NestJS + NodeAdapter, req/s | NestJS + NodeAdapter vs. NestJS + Express (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Node.js 24 | 20,262 | 22,633 | +12 % (NestJS + NodeAdapter better) | +13 % (NestJS + NodeAdapter better) |
| Apple M4 Max | native macOS | Bun | 24,619 | 26,841 | +9.0 % (NestJS + NodeAdapter better) | +12 % (NestJS + NodeAdapter better) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 11,671 | 14,002 | +20 % (NestJS + NodeAdapter better) | +26 % (NestJS + NodeAdapter better) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 14,294 | 16,962 | +19 % (NestJS + NodeAdapter better) | +33 % (NestJS + NodeAdapter better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| NestJS + Express | 23 + 384 shared | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-express@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 96 | 15.3 |
| NestJS + NodeAdapter | 21 + 384 shared | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-node@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 112 | 16.7 |

## Context

- NestJS 12.6.3 with `@nestjs/platform-express` — the same NestJS application module as the other two NestJS variants.
- NestJS 12.6.3 with `@nestjs/platform-node` (NodeAdapter, new in NestJS 12) — the same NestJS application module on bare `node:http`.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [nestjs-express@node24-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@node24-docker/), [nestjs-node@node24-docker](../results/2026-12-01-m4max/docker/runs/nestjs-node@node24-docker/), [nestjs-express@node26-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@node26-docker/), [nestjs-node@node26-docker](../results/2026-12-01-m4max/docker/runs/nestjs-node@node26-docker/), [nestjs-express@bun-docker](../results/2026-12-01-m4max/docker/runs/nestjs-express@bun-docker/), [nestjs-node@bun-docker](../results/2026-12-01-m4max/docker/runs/nestjs-node@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [nestjs-express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@node24-docker/), [nestjs-node@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-node@node24-docker/), [nestjs-express@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@node26-docker/), [nestjs-node@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-node@node26-docker/), [nestjs-express@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-express@bun-docker/), [nestjs-node@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-node@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
