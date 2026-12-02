# Bun.serve vs. Hono: throughput, CPU, latency and memory

**Question.** What does Hono cost on top of raw Bun.serve?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Bun. Values compare **Hono with Bun.serve** on the same runtime and machine.

## Short answer

- Hono delivers less throughput than Bun.serve on Bun on both platforms: −8.9 % to −14 % (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, Hono relative to Bun.serve (negative = cheaper): Bun +9.0 % / +12 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), Hono relative to Bun.serve: Bun −15 % / −22 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Bun.serve, req/s | Hono, req/s | Hono vs. Bun.serve | CPU µs/request (Bun.serve / Hono) | CPU change | p99 @5k, ms (Bun.serve / Hono) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Bun | 51,348 (0.2 %) | 46,782 (0.8 %) | −8.9 % (Hono worse) | 37.8 / 41.2 | +9.0 % (Hono worse) | 0.47 / 0.48 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 24,935 (0.3 %) | 21,477 (1.0 %) | −14 % (Hono worse) | 65.5 / 73.5 | +12 % (Hono worse) | 1.28 / 1.33 |

![Hono relative to Bun.serve](charts/bun-serve-vs-hono.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

Hono throughput as a share of Bun.serve on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Bun | 0.84 | 0.85 | 0.92 | 0.85 | 0.85 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.89 | 0.86 | 0.91 | 0.82 | 0.78 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Bun.serve @5k p50 / p99 / p99.9, ms | Hono @5k | Bun.serve @70 % p99 / p99.9, ms | Hono @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Bun | 0.05 / 0.47 / 0.83 | 0.06 / 0.48 / 0.89 | 1.60 / 3.31 | 1.93 / 6.17 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.09 / 1.28 / 2.21 | 0.10 / 1.33 / 2.83 | 5.65 / 15.91 | 5.06 / 8.85 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Bun.serve / Hono) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Bun | 54 / 55 | 89 / 104 | 98 / 101 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 52 / 53 | 84 / 98 | 217 / 217 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Bun.serve, req/s | Hono, req/s | Hono vs. Bun.serve (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Bun | 32,990 | 30,732 | −6.8 % (Hono worse) | −10 % (Hono worse) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 26,366 | 23,522 | −11 % (Hono worse) | −22 % (Hono worse) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Bun.serve | 163 | none | 1 | 5.9 |
| Hono | 192 | @hono/node-server@2.1.11, hono@4.13.23 | 3 | 7.3 |

## Context

- Bun.serve — Bun's native HTTP server with Web Request/Response and a `routes` table; the baseline on Bun.
- Hono 4.13.23 — Web-standard API. On Node.js it runs through `@hono/node-server` 2.1.11 (Web Request/Response adapter, defaults incl. `autoCleanupIncoming: true`); on Bun it runs natively on `Bun.serve`.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [bun-serve@bun-docker](../results/2026-12-01-m4max/docker/runs/bun-serve@bun-docker/), [hono@bun-docker](../results/2026-12-01-m4max/docker/runs/hono@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [bun-serve@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/bun-serve@bun-docker/), [hono@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
