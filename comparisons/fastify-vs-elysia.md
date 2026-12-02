# Fastify vs. Elysia: throughput, CPU, latency and memory

**Question.** How does Bun-first Elysia compare with Fastify on Node.js and on Bun?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **Elysia with Fastify** on the same runtime and machine.

## Short answer

- The answer depends on the runtime: Node.js 24 −12 % / −21 %; Node.js 26 −13 % / −23 %; Bun +14 % / +18 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM); mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, Elysia relative to Fastify (negative = cheaper): Node.js 24 +1.4 % / +15 %; Node.js 26 +14 % / +18 %; Bun −6.8 % / −8.1 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), Elysia relative to Fastify: Node.js 24 −15 % / −24 %; Node.js 26 −18 % / −24 %; Bun +22 % / +31 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Fastify, req/s | Elysia, req/s | Elysia vs. Fastify | CPU µs/request (Fastify / Elysia) | CPU change | p99 @5k, ms (Fastify / Elysia) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 35,713 (1.0 %) | 31,344 (1.7 %) | −12 % (Elysia worse) | 47.9 / 48.5 | +1.4 % (within ±5 %) | 0.61 / 0.67 |
| Apple M4 Max | Node.js 26 | 37,195 (0.3 %) | 32,286 (0.9 %) | −13 % (Elysia worse) | 47.4 / 54.3 | +14 % (Elysia worse) | 0.63 / 0.67 |
| Apple M4 Max | Bun | 43,584 (0.6 %) | 49,858 (0.7 %) | +14 % (Elysia better) | 42.3 / 39.4 | −6.8 % (Elysia better) | 0.52 / 0.48 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 17,194 (0.8 %) | 13,506 (0.5 %) | −21 % (Elysia worse) | 84.5 / 96.8 | +15 % (Elysia worse) | 1.08 / 1.33 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 18,231 (0.9 %) | 14,019 (1.5 %) | −23 % (Elysia worse) | 83.9 / 98.9 | +18 % (Elysia worse) | 1.15 / 1.43 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 20,090 (1.7 %) | 23,795 (0.7 %) | +18 % (Elysia better) | 77.3 / 71.0 | −8.1 % (Elysia better) | 1.35 / 1.32 |

![Elysia relative to Fastify](charts/fastify-vs-elysia.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

Elysia throughput as a share of Fastify on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.82 | 0.83 | 0.94 | 0.80 | 0.85 |
| Apple M4 Max | Node.js 26 | 0.81 | 0.84 | 0.90 | 0.79 | 0.82 |
| Apple M4 Max | Bun | 1.29 | 1.21 | 1.11 | 1.20 | 1.22 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.84 | 0.69 | 0.86 | 0.70 | 0.76 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.84 | 0.67 | 0.85 | 0.65 | 0.76 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 1.17 | 1.14 | 1.16 | 1.20 | 1.31 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Fastify @5k p50 / p99 / p99.9, ms | Elysia @5k | Fastify @70 % p99 / p99.9, ms | Elysia @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.06 / 0.61 / 0.78 | 0.07 / 0.67 / 0.93 | 1.36 / 5.09 | 1.53 / 4.47 |
| Apple M4 Max | Node.js 26 | 0.06 / 0.63 / 0.86 | 0.07 / 0.67 / 0.94 | 1.36 / 6.45 | 1.81 / 5.49 |
| Apple M4 Max | Bun | 0.06 / 0.52 / 0.91 | 0.05 / 0.48 / 0.81 | 1.62 / 5.76 | 1.75 / 5.90 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.11 / 1.08 / 1.81 | 0.17 / 1.33 / 2.76 | 4.95 / 18.06 | 3.56 / 13.63 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.11 / 1.15 / 2.18 | 0.13 / 1.43 / 3.14 | 5.21 / 14.80 | 4.05 / 9.63 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.10 / 1.35 / 2.57 | 0.09 / 1.32 / 2.25 | 5.23 / 9.98 | 6.37 / 16.99 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Fastify / Elysia) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 93 / 97 | 147 / 152 | 162 / 178 |
| Apple M4 Max | Node.js 26 | 94 / 98 | 133 / 138 | 175 / 172 |
| Apple M4 Max | Bun | 69 / 62 | 138 / 99 | 157 / 124 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 95 / 100 | 143 / 149 | 353 / 369 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 95 / 99 | 126 / 131 | 348 / 377 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 68 / 59 | 132 / 94 | 325 / 257 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Fastify, req/s | Elysia, req/s | Elysia vs. Fastify (mixed) | orders write |
|---|---|---|---|---|---|---|
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 18,943 | 14,608 | −23 % (Elysia worse) | −25 % (Elysia worse) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 22,302 | 26,060 | +17 % (Elysia better) | +27 % (Elysia better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Fastify | 223 | fastify@5.12.8 | 49 | 14.1 |
| Elysia | 211 | @elysiajs/node@1.4.5, @sinclair/typebox@0.34.52, elysia@1.4.32 | 21 | 10.0 |

## Context

- Fastify 5.12.8 — encapsulated plugins, find-my-way router, `setValidatorCompiler` with the shared Zod schemas.
- Elysia 1.4.32 — Bun-first framework with ahead-of-time handler compilation; on Node.js it runs through `@elysiajs/node` 1.4.5 (srvx).

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [fastify@node24-docker](../results/2026-12-01-m4max/docker/runs/fastify@node24-docker/), [elysia@node24-docker](../results/2026-12-01-m4max/docker/runs/elysia@node24-docker/), [fastify@node26-docker](../results/2026-12-01-m4max/docker/runs/fastify@node26-docker/), [elysia@node26-docker](../results/2026-12-01-m4max/docker/runs/elysia@node26-docker/), [fastify@bun-docker](../results/2026-12-01-m4max/docker/runs/fastify@bun-docker/), [elysia@bun-docker](../results/2026-12-01-m4max/docker/runs/elysia@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [fastify@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node24-docker/), [elysia@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/elysia@node24-docker/), [fastify@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node26-docker/), [elysia@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/elysia@node26-docker/), [fastify@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@bun-docker/), [elysia@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/elysia@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
