# NestJS: Fastify adapter vs. NodeAdapter: throughput, CPU, latency and memory

**Question.** Fastify adapter or the new NodeAdapter for NestJS 12?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **NestJS + NodeAdapter with NestJS + Fastify** on the same runtime and machine.

## Short answer

- NestJS + NodeAdapter has higher median throughput than NestJS + Fastify on every runtime and on both platforms (+1.4 % to +7.0 %), but only 1 of 6 differences exceed the ±5 % interpretation threshold (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, NestJS + NodeAdapter relative to NestJS + Fastify (negative = cheaper): Node.js 24 −1.1 % / −5.7 %; Node.js 26 −1.1 % / +0.9 %; Bun −1.5 % / −3.9 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), NestJS + NodeAdapter relative to NestJS + Fastify: Node.js 24 −1.4 % / +2.5 %; Node.js 26 +4.0 % / +2.9 %; Bun +9.0 % / +9.9 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | NestJS + Fastify, req/s | NestJS + NodeAdapter, req/s | NestJS + NodeAdapter vs. NestJS + Fastify | CPU µs/request (NestJS + Fastify / NestJS + NodeAdapter) | CPU change | p99 @5k, ms (NestJS + Fastify / NestJS + NodeAdapter) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 27,442 (2.1 %) | 28,042 (2.4 %) | +2.2 % (within ±5 %) | 58.1 / 57.4 | −1.1 % (within ±5 %) | 0.66 / 0.74 |
| Apple M4 Max | Node.js 26 | 29,303 (1.1 %) | 29,701 (0.6 %) | +1.4 % (within ±5 %) | 55.7 / 55.1 | −1.1 % (within ±5 %) | 0.68 / 0.66 |
| Apple M4 Max | Bun | 35,057 (0.2 %) | 36,782 (0.6 %) | +4.9 % (within ±5 %) | 49.8 / 49.1 | −1.5 % (within ±5 %) | 0.58 / 0.55 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 11,813 (1.6 %) | 12,255 (1.4 %) | +3.7 % (within ±5 %) | 113.7 / 107.2 | −5.7 % (NestJS + NodeAdapter better) | 1.52 / 1.32 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 13,105 (0.9 %) | 13,305 (3.1 %) | +1.5 % (within ±5 %) | 102.9 / 103.9 | +0.9 % (within ±5 %) | 1.34 / 1.35 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 14,539 (1.4 %) | 15,554 (0.9 %) | +7.0 % (NestJS + NodeAdapter better) | 100.4 / 96.5 | −3.9 % (within ±5 %) | 1.73 / 1.75 |

![NestJS + NodeAdapter relative to NestJS + Fastify](charts/nestjs-fastify-vs-node-adapter.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

NestJS + NodeAdapter throughput as a share of NestJS + Fastify on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 1.06 | 1.01 | 0.93 | 1.11 | 0.99 |
| Apple M4 Max | Node.js 26 | 0.99 | 1.02 | 1.00 | 1.01 | 1.04 |
| Apple M4 Max | Bun | 1.12 | 1.06 | 1.04 | 1.05 | 1.09 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 1.16 | 1.07 | 1.02 | 1.06 | 1.03 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 1.08 | 1.12 | 1.09 | 0.96 | 1.03 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 1.14 | 1.13 | 1.09 | 1.10 | 1.10 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | NestJS + Fastify @5k p50 / p99 / p99.9, ms | NestJS + NodeAdapter @5k | NestJS + Fastify @70 % p99 / p99.9, ms | NestJS + NodeAdapter @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.07 / 0.66 / 0.97 | 0.07 / 0.74 / 1.00 | 1.48 / 4.71 | 1.69 / 12.03 |
| Apple M4 Max | Node.js 26 | 0.07 / 0.68 / 1.08 | 0.07 / 0.66 / 1.03 | 1.76 / 4.53 | 1.68 / 4.76 |
| Apple M4 Max | Bun | 0.06 / 0.58 / 1.05 | 0.06 / 0.55 / 1.03 | 1.81 / 5.44 | 1.70 / 5.40 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.13 / 1.52 / 3.09 | 0.14 / 1.32 / 6.36 | 3.97 / 9.97 | 3.83 / 17.43 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.13 / 1.34 / 6.96 | 0.12 / 1.35 / 5.04 | 5.12 / 21.26 | 4.06 / 18.16 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.12 / 1.73 / 3.98 | 0.12 / 1.75 / 3.70 | 5.17 / 12.39 | 4.82 / 9.54 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (NestJS + Fastify / NestJS + NodeAdapter) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 119 / 118 | 185 / 181 | 260 / 244 |
| Apple M4 Max | Node.js 26 | 115 / 116 | 168 / 157 | 252 / 238 |
| Apple M4 Max | Bun | 87 / 85 | 171 / 163 | 211 / 184 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 120 / 118 | 173 / 167 | 540 / 519 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 117 / 115 | 156 / 150 | 530 / 505 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 85 / 83 | 160 / 157 | 419 / 379 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | NestJS + Fastify, req/s | NestJS + NodeAdapter, req/s | NestJS + NodeAdapter vs. NestJS + Fastify (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Node.js 24 | 22,451 | 22,633 | +0.8 % (within ±5 %) | +1.2 % (within ±5 %) |
| Apple M4 Max | native macOS | Bun | 25,870 | 26,841 | +3.8 % (within ±5 %) | +3.1 % (within ±5 %) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 13,579 | 14,002 | +3.1 % (within ±5 %) | +2.0 % (within ±5 %) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 15,937 | 16,962 | +6.4 % (NestJS + NodeAdapter better) | +8.0 % (NestJS + NodeAdapter better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| NestJS + Fastify | 38 + 384 shared | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-fastify@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 150 | 24.1 |
| NestJS + NodeAdapter | 21 + 384 shared | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-node@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 112 | 16.7 |

## Context

- NestJS 12.6.3 with `@nestjs/platform-fastify` — the same NestJS application module; routing and validation are done by NestJS.
- NestJS 12.6.3 with `@nestjs/platform-node` (NodeAdapter, new in NestJS 12) — the same NestJS application module on bare `node:http`.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [nestjs-fastify@node24-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@node24-docker/), [nestjs-node@node24-docker](../results/2026-12-01-m4max/docker/runs/nestjs-node@node24-docker/), [nestjs-fastify@node26-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@node26-docker/), [nestjs-node@node26-docker](../results/2026-12-01-m4max/docker/runs/nestjs-node@node26-docker/), [nestjs-fastify@bun-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@bun-docker/), [nestjs-node@bun-docker](../results/2026-12-01-m4max/docker/runs/nestjs-node@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [nestjs-fastify@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@node24-docker/), [nestjs-node@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-node@node24-docker/), [nestjs-fastify@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@node26-docker/), [nestjs-node@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-node@node26-docker/), [nestjs-fastify@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@bun-docker/), [nestjs-node@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-node@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
