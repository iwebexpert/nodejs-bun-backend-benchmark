# NestJS vs. Fastify: throughput, CPU, latency and memory

**Question.** What does the NestJS layer cost on top of the same Fastify engine?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **NestJS + Fastify with Fastify** on the same runtime and machine.

## Short answer

- NestJS + Fastify delivers less throughput than Fastify on every runtime and on both platforms: −20 % to −31 % (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, NestJS + Fastify relative to Fastify (negative = cheaper): Node.js 24 +21 % / +34 %; Node.js 26 +17 % / +23 %; Bun +18 % / +30 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), NestJS + Fastify relative to Fastify: Node.js 24 −27 % / −37 %; Node.js 26 −35 % / −38 %; Bun −30 % / −42 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Fastify, req/s | NestJS + Fastify, req/s | NestJS + Fastify vs. Fastify | CPU µs/request (Fastify / NestJS + Fastify) | CPU change | p99 @5k, ms (Fastify / NestJS + Fastify) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 35,713 (1.0 %) | 27,442 (2.1 %) | −23 % (NestJS + Fastify worse) | 47.9 / 58.1 | +21 % (NestJS + Fastify worse) | 0.61 / 0.66 |
| Apple M4 Max | Node.js 26 | 37,195 (0.3 %) | 29,303 (1.1 %) | −21 % (NestJS + Fastify worse) | 47.4 / 55.7 | +17 % (NestJS + Fastify worse) | 0.63 / 0.68 |
| Apple M4 Max | Bun | 43,584 (0.6 %) | 35,057 (0.2 %) | −20 % (NestJS + Fastify worse) | 42.3 / 49.8 | +18 % (NestJS + Fastify worse) | 0.52 / 0.58 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 17,194 (0.8 %) | 11,813 (1.6 %) | −31 % (NestJS + Fastify worse) | 84.5 / 113.7 | +34 % (NestJS + Fastify worse) | 1.08 / 1.52 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 18,231 (0.9 %) | 13,105 (0.9 %) | −28 % (NestJS + Fastify worse) | 83.9 / 102.9 | +23 % (NestJS + Fastify worse) | 1.15 / 1.34 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 20,090 (1.7 %) | 14,539 (1.4 %) | −28 % (NestJS + Fastify worse) | 77.3 / 100.4 | +30 % (NestJS + Fastify worse) | 1.35 / 1.73 |

![NestJS + Fastify relative to Fastify](charts/nestjs-vs-fastify.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

NestJS + Fastify throughput as a share of Fastify on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.70 | 0.70 | 0.84 | 0.65 | 0.73 |
| Apple M4 Max | Node.js 26 | 0.70 | 0.69 | 0.84 | 0.70 | 0.65 |
| Apple M4 Max | Bun | 0.73 | 0.75 | 0.85 | 0.77 | 0.70 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.66 | 0.58 | 0.70 | 0.60 | 0.63 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.74 | 0.58 | 0.72 | 0.58 | 0.62 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.74 | 0.65 | 0.77 | 0.64 | 0.58 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Fastify @5k p50 / p99 / p99.9, ms | NestJS + Fastify @5k | Fastify @70 % p99 / p99.9, ms | NestJS + Fastify @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.06 / 0.61 / 0.78 | 0.07 / 0.66 / 0.97 | 1.36 / 5.09 | 1.48 / 4.71 |
| Apple M4 Max | Node.js 26 | 0.06 / 0.63 / 0.86 | 0.07 / 0.68 / 1.08 | 1.36 / 6.45 | 1.76 / 4.53 |
| Apple M4 Max | Bun | 0.06 / 0.52 / 0.91 | 0.06 / 0.58 / 1.05 | 1.62 / 5.76 | 1.81 / 5.44 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.11 / 1.08 / 1.81 | 0.13 / 1.52 / 3.09 | 4.95 / 18.06 | 3.97 / 9.97 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.11 / 1.15 / 2.18 | 0.13 / 1.34 / 6.96 | 5.21 / 14.80 | 5.12 / 21.26 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.10 / 1.35 / 2.57 | 0.12 / 1.73 / 3.98 | 5.23 / 9.98 | 5.17 / 12.39 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Fastify / NestJS + Fastify) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 93 / 119 | 147 / 185 | 162 / 260 |
| Apple M4 Max | Node.js 26 | 94 / 115 | 133 / 168 | 175 / 252 |
| Apple M4 Max | Bun | 69 / 87 | 138 / 171 | 157 / 211 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 95 / 120 | 143 / 173 | 353 / 540 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 95 / 117 | 126 / 156 | 348 / 530 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 68 / 85 | 132 / 160 | 325 / 419 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Fastify, req/s | NestJS + Fastify, req/s | NestJS + Fastify vs. Fastify (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Node.js 24 | 26,054 | 22,451 | −14 % (NestJS + Fastify worse) | −21 % (NestJS + Fastify worse) |
| Apple M4 Max | native macOS | Bun | 30,007 | 25,870 | −14 % (NestJS + Fastify worse) | −17 % (NestJS + Fastify worse) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 18,943 | 13,579 | −28 % (NestJS + Fastify worse) | −39 % (NestJS + Fastify worse) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 22,302 | 15,937 | −29 % (NestJS + Fastify worse) | −41 % (NestJS + Fastify worse) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Fastify | 223 | fastify@5.12.8 | 49 | 14.1 |
| NestJS + Fastify | 38 + 384 shared | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-fastify@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 150 | 24.1 |

## Context

- Fastify 5.12.8 — encapsulated plugins, find-my-way router, `setValidatorCompiler` with the shared Zod schemas.
- NestJS 12.6.3 with `@nestjs/platform-fastify` — the same NestJS application module; routing and validation are done by NestJS.
- For the cost of NestJS on its fastest adapter see [NestJS: Fastify adapter vs. NodeAdapter](nestjs-fastify-vs-node-adapter.md).

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [fastify@node24-docker](../results/2026-12-01-m4max/docker/runs/fastify@node24-docker/), [nestjs-fastify@node24-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@node24-docker/), [fastify@node26-docker](../results/2026-12-01-m4max/docker/runs/fastify@node26-docker/), [nestjs-fastify@node26-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@node26-docker/), [fastify@bun-docker](../results/2026-12-01-m4max/docker/runs/fastify@bun-docker/), [nestjs-fastify@bun-docker](../results/2026-12-01-m4max/docker/runs/nestjs-fastify@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [fastify@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node24-docker/), [nestjs-fastify@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@node24-docker/), [fastify@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node26-docker/), [nestjs-fastify@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@node26-docker/), [fastify@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@bun-docker/), [nestjs-fastify@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/nestjs-fastify@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
