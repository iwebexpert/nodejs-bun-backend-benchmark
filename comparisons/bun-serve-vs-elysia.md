# Bun.serve vs. Elysia: throughput, CPU, latency and memory

**Question.** How close does Elysia come to raw Bun.serve?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Bun. Values compare **Elysia with Bun.serve** on the same runtime and machine.

## Short answer

- Elysia has lower median throughput than Bun.serve on Bun on both platforms (−4.6 % to −2.9 %), but none of the differences exceeds the ±5 % interpretation threshold (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, Elysia relative to Bun.serve (negative = cheaper): Bun +4.2 % / +8.4 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), Elysia relative to Bun.serve: Bun −1.4 % / −0.9 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Bun.serve, req/s | Elysia, req/s | Elysia vs. Bun.serve | CPU µs/request (Bun.serve / Elysia) | CPU change | p99 @5k, ms (Bun.serve / Elysia) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Bun | 51,348 (0.2 %) | 49,858 (0.7 %) | −2.9 % (within ±5 %) | 37.8 / 39.4 | +4.2 % (within ±5 %) | 0.47 / 0.48 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 24,935 (0.3 %) | 23,795 (0.7 %) | −4.6 % (within ±5 %) | 65.5 / 71.0 | +8.4 % (Elysia worse) | 1.28 / 1.32 |

![Elysia relative to Bun.serve](charts/bun-serve-vs-elysia.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

Elysia throughput as a share of Bun.serve on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Bun | 0.92 | 0.91 | 1.00 | 0.96 | 0.99 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.94 | 0.94 | 1.02 | 0.93 | 0.99 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Bun.serve @5k p50 / p99 / p99.9, ms | Elysia @5k | Bun.serve @70 % p99 / p99.9, ms | Elysia @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Bun | 0.05 / 0.47 / 0.83 | 0.05 / 0.48 / 0.81 | 1.60 / 3.31 | 1.75 / 5.90 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.09 / 1.28 / 2.21 | 0.09 / 1.32 / 2.25 | 5.65 / 15.91 | 6.37 / 16.99 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Bun.serve / Elysia) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Bun | 54 / 62 | 89 / 99 | 98 / 124 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 52 / 59 | 84 / 94 | 217 / 257 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Bun.serve, req/s | Elysia, req/s | Elysia vs. Bun.serve (mixed) | orders write |
|---|---|---|---|---|---|---|
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 26,366 | 26,060 | −1.2 % (within ±5 %) | −5.2 % (Elysia worse) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Bun.serve | 163 | none | 1 | 5.9 |
| Elysia | 211 | @elysiajs/node@1.4.5, @sinclair/typebox@0.34.52, elysia@1.4.32 | 21 | 10.0 |

## Context

- Bun.serve — Bun's native HTTP server with Web Request/Response and a `routes` table; the baseline on Bun.
- Elysia 1.4.32 — Bun-first framework with ahead-of-time handler compilation; on Node.js it runs through `@elysiajs/node` 1.4.5 (srvx).

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [bun-serve@bun-docker](../results/2026-12-01-m4max/docker/runs/bun-serve@bun-docker/), [elysia@bun-docker](../results/2026-12-01-m4max/docker/runs/elysia@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [bun-serve@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/bun-serve@bun-docker/), [elysia@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/elysia@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
