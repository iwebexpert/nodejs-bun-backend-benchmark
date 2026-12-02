# Hono vs. Elysia: throughput, CPU, latency and memory

**Question.** Hono or Elysia — which Web-standard framework is cheaper per request, and where?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **Elysia with Hono** on the same runtime and machine.

## Short answer

- Elysia delivers more throughput than Hono on every runtime and on both platforms: +6.6 % to +11 % (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, Elysia relative to Hono (negative = cheaper): Node.js 24 −15 % / −13 %; Node.js 26 −6.0 % / −8.7 %; Bun −4.5 % / −3.4 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), Elysia relative to Hono: Node.js 24 +60 % / +69 %; Node.js 26 +64 % / +79 %; Bun +15 % / +27 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Hono, req/s | Elysia, req/s | Elysia vs. Hono | CPU µs/request (Hono / Elysia) | CPU change | p99 @5k, ms (Hono / Elysia) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 28,416 (0.1 %) | 31,344 (1.7 %) | +10 % (Elysia better) | 57.4 / 48.5 | −15 % (Elysia better) | 0.71 / 0.67 |
| Apple M4 Max | Node.js 26 | 29,418 (1.2 %) | 32,286 (0.9 %) | +9.7 % (Elysia better) | 57.7 / 54.3 | −6.0 % (Elysia better) | 0.72 / 0.67 |
| Apple M4 Max | Bun | 46,782 (0.8 %) | 49,858 (0.7 %) | +6.6 % (Elysia better) | 41.2 / 39.4 | −4.5 % (within ±5 %) | 0.48 / 0.48 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 12,180 (1.4 %) | 13,506 (0.5 %) | +11 % (Elysia better) | 111.6 / 96.8 | −13 % (Elysia better) | 1.63 / 1.33 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 12,855 (0.8 %) | 14,019 (1.5 %) | +9.0 % (Elysia better) | 108.3 / 98.9 | −8.7 % (Elysia better) | 1.75 / 1.43 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 21,477 (1.0 %) | 23,795 (0.7 %) | +11 % (Elysia better) | 73.5 / 71.0 | −3.4 % (within ±5 %) | 1.33 / 1.32 |

![Elysia relative to Hono](charts/hono-vs-elysia.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

Elysia throughput as a share of Hono on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 1.03 | 0.99 | 1.06 | 1.03 | 1.60 |
| Apple M4 Max | Node.js 26 | 1.02 | 0.97 | 1.06 | 0.99 | 1.64 |
| Apple M4 Max | Bun | 1.09 | 1.08 | 1.09 | 1.12 | 1.15 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 1.00 | 0.89 | 1.11 | 0.97 | 1.69 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 1.05 | 0.89 | 1.12 | 0.95 | 1.79 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 1.07 | 1.09 | 1.12 | 1.14 | 1.27 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Hono @5k p50 / p99 / p99.9, ms | Elysia @5k | Hono @70 % p99 / p99.9, ms | Elysia @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.07 / 0.71 / 1.12 | 0.07 / 0.67 / 0.93 | 3.06 / 7.49 | 1.53 / 4.47 |
| Apple M4 Max | Node.js 26 | 0.07 / 0.72 / 1.75 | 0.07 / 0.67 / 0.94 | 4.03 / 8.94 | 1.81 / 5.49 |
| Apple M4 Max | Bun | 0.06 / 0.48 / 0.89 | 0.05 / 0.48 / 0.81 | 1.93 / 6.17 | 1.75 / 5.90 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.13 / 1.63 / 3.19 | 0.17 / 1.33 / 2.76 | 4.57 / 10.94 | 3.56 / 13.63 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.14 / 1.75 / 4.18 | 0.13 / 1.43 / 3.14 | 7.71 / 18.24 | 4.05 / 9.63 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.10 / 1.33 / 2.83 | 0.09 / 1.32 / 2.25 | 5.06 / 8.85 | 6.37 / 16.99 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Hono / Elysia) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 90 / 97 | 167 / 152 | 145 / 178 |
| Apple M4 Max | Node.js 26 | 94 / 98 | 157 / 138 | 136 / 172 |
| Apple M4 Max | Bun | 55 / 62 | 104 / 99 | 101 / 124 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 92 / 100 | 158 / 149 | 301 / 369 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 94 / 99 | 143 / 131 | 300 / 377 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 53 / 59 | 98 / 94 | 217 / 257 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Hono, req/s | Elysia, req/s | Elysia vs. Hono (mixed) | orders write |
|---|---|---|---|---|---|---|
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 13,372 | 14,608 | +9.2 % (Elysia better) | +70 % (Elysia better) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 23,522 | 26,060 | +11 % (Elysia better) | +22 % (Elysia better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Hono | 192 | @hono/node-server@2.1.11, hono@4.13.23 | 3 | 7.3 |
| Elysia | 211 | @elysiajs/node@1.4.5, @sinclair/typebox@0.34.52, elysia@1.4.32 | 21 | 10.0 |

## Context

- Hono 4.13.23 — Web-standard API. On Node.js it runs through `@hono/node-server` 2.1.11 (Web Request/Response adapter, defaults incl. `autoCleanupIncoming: true`); on Bun it runs natively on `Bun.serve`.
- Elysia 1.4.32 — Bun-first framework with ahead-of-time handler compilation; on Node.js it runs through `@elysiajs/node` 1.4.5 (srvx).

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [hono@node24-docker](../results/2026-12-01-m4max/docker/runs/hono@node24-docker/), [elysia@node24-docker](../results/2026-12-01-m4max/docker/runs/elysia@node24-docker/), [hono@node26-docker](../results/2026-12-01-m4max/docker/runs/hono@node26-docker/), [elysia@node26-docker](../results/2026-12-01-m4max/docker/runs/elysia@node26-docker/), [hono@bun-docker](../results/2026-12-01-m4max/docker/runs/hono@bun-docker/), [elysia@bun-docker](../results/2026-12-01-m4max/docker/runs/elysia@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [hono@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@node24-docker/), [elysia@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/elysia@node24-docker/), [hono@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@node26-docker/), [elysia@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/elysia@node26-docker/), [hono@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@bun-docker/), [elysia@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/elysia@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
