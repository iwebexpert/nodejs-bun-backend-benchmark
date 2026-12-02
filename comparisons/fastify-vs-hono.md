# Fastify vs. Hono: throughput, CPU, latency and memory

**Question.** Fastify or Hono for a JSON API — which one costs less per request on Node.js and on Bun?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **Hono with Fastify** on the same runtime and machine.

## Short answer

- The answer depends on the runtime: Node.js 24 −20 % / −29 %; Node.js 26 −21 % / −29 %; Bun +7.3 % / +6.9 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM); mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, Hono relative to Fastify (negative = cheaper): Node.js 24 +20 % / +32 %; Node.js 26 +22 % / +29 %; Bun −2.4 % / −4.8 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), Hono relative to Fastify: Node.js 24 −47 % / −55 %; Node.js 26 −50 % / −58 %; Bun +5.8 % / +3.2 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Fastify, req/s | Hono, req/s | Hono vs. Fastify | CPU µs/request (Fastify / Hono) | CPU change | p99 @5k, ms (Fastify / Hono) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 35,713 (1.0 %) | 28,416 (0.1 %) | −20 % (Hono worse) | 47.9 / 57.4 | +20 % (Hono worse) | 0.61 / 0.71 |
| Apple M4 Max | Node.js 26 | 37,195 (0.3 %) | 29,418 (1.2 %) | −21 % (Hono worse) | 47.4 / 57.7 | +22 % (Hono worse) | 0.63 / 0.72 |
| Apple M4 Max | Bun | 43,584 (0.6 %) | 46,782 (0.8 %) | +7.3 % (Hono better) | 42.3 / 41.2 | −2.4 % (within ±5 %) | 0.52 / 0.48 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 17,194 (0.8 %) | 12,180 (1.4 %) | −29 % (Hono worse) | 84.5 / 111.6 | +32 % (Hono worse) | 1.08 / 1.63 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 18,231 (0.9 %) | 12,855 (0.8 %) | −29 % (Hono worse) | 83.9 / 108.3 | +29 % (Hono worse) | 1.15 / 1.75 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 20,090 (1.7 %) | 21,477 (1.0 %) | +6.9 % (Hono better) | 77.3 / 73.5 | −4.8 % (within ±5 %) | 1.35 / 1.33 |

![Hono relative to Fastify](charts/fastify-vs-hono.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

Hono throughput as a share of Fastify on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.80 | 0.85 | 0.88 | 0.77 | 0.53 |
| Apple M4 Max | Node.js 26 | 0.79 | 0.86 | 0.85 | 0.80 | 0.50 |
| Apple M4 Max | Bun | 1.19 | 1.13 | 1.02 | 1.07 | 1.06 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.84 | 0.78 | 0.78 | 0.72 | 0.45 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.81 | 0.75 | 0.76 | 0.68 | 0.42 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 1.10 | 1.04 | 1.03 | 1.06 | 1.03 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Fastify @5k p50 / p99 / p99.9, ms | Hono @5k | Fastify @70 % p99 / p99.9, ms | Hono @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.06 / 0.61 / 0.78 | 0.07 / 0.71 / 1.12 | 1.36 / 5.09 | 3.06 / 7.49 |
| Apple M4 Max | Node.js 26 | 0.06 / 0.63 / 0.86 | 0.07 / 0.72 / 1.75 | 1.36 / 6.45 | 4.03 / 8.94 |
| Apple M4 Max | Bun | 0.06 / 0.52 / 0.91 | 0.06 / 0.48 / 0.89 | 1.62 / 5.76 | 1.93 / 6.17 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.11 / 1.08 / 1.81 | 0.13 / 1.63 / 3.19 | 4.95 / 18.06 | 4.57 / 10.94 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.11 / 1.15 / 2.18 | 0.14 / 1.75 / 4.18 | 5.21 / 14.80 | 7.71 / 18.24 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.10 / 1.35 / 2.57 | 0.10 / 1.33 / 2.83 | 5.23 / 9.98 | 5.06 / 8.85 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Fastify / Hono) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 93 / 90 | 147 / 167 | 162 / 145 |
| Apple M4 Max | Node.js 26 | 94 / 94 | 133 / 157 | 175 / 136 |
| Apple M4 Max | Bun | 69 / 55 | 138 / 104 | 157 / 101 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 95 / 92 | 143 / 158 | 353 / 301 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 95 / 94 | 126 / 143 | 348 / 300 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 68 / 53 | 132 / 98 | 325 / 217 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Fastify, req/s | Hono, req/s | Hono vs. Fastify (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Node.js 24 | 26,054 | 22,327 | −14 % (Hono worse) | −34 % (Hono worse) |
| Apple M4 Max | native macOS | Bun | 30,007 | 30,732 | +2.4 % (within ±5 %) | +0.9 % (within ±5 %) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 18,943 | 13,372 | −29 % (Hono worse) | −56 % (Hono worse) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 22,302 | 23,522 | +5.5 % (Hono better) | +4.0 % (within ±5 %) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Fastify | 223 | fastify@5.12.8 | 49 | 14.1 |
| Hono | 192 | @hono/node-server@2.1.11, hono@4.13.23 | 3 | 7.3 |

## Context

- Fastify 5.12.8 — encapsulated plugins, find-my-way router, `setValidatorCompiler` with the shared Zod schemas.
- Hono 4.13.23 — Web-standard API. On Node.js it runs through `@hono/node-server` 2.1.11 (Web Request/Response adapter, defaults incl. `autoCleanupIncoming: true`); on Bun it runs natively on `Bun.serve`.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [fastify@node24-docker](../results/2026-12-01-m4max/docker/runs/fastify@node24-docker/), [hono@node24-docker](../results/2026-12-01-m4max/docker/runs/hono@node24-docker/), [fastify@node26-docker](../results/2026-12-01-m4max/docker/runs/fastify@node26-docker/), [hono@node26-docker](../results/2026-12-01-m4max/docker/runs/hono@node26-docker/), [fastify@bun-docker](../results/2026-12-01-m4max/docker/runs/fastify@bun-docker/), [hono@bun-docker](../results/2026-12-01-m4max/docker/runs/hono@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [fastify@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node24-docker/), [hono@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@node24-docker/), [fastify@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node26-docker/), [hono@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@node26-docker/), [fastify@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@bun-docker/), [hono@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
