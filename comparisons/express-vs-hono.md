# Express vs. Hono: throughput, CPU, latency and memory

**Question.** Is Hono a faster replacement for Express, and does the answer depend on the runtime?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **Hono with Express** on the same runtime and machine.

## Short answer

- The answer depends on the runtime: Node.js 24 +10 % / −4.8 %; Node.js 26 +6.4 % / −5.3 %; Bun +39 % / +36 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM); mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, Hono relative to Express (negative = cheaper): Node.js 24 +2.7 % / +5.7 %; Node.js 26 +5.2 % / +6.8 %; Bun −14 % / −19 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), Hono relative to Express: Node.js 24 −28 % / −33 %; Node.js 26 −32 % / −35 %; Bun +34 % / +53 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Express, req/s | Hono, req/s | Hono vs. Express | CPU µs/request (Express / Hono) | CPU change | p99 @5k, ms (Express / Hono) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 25,760 (1.7 %) | 28,416 (0.1 %) | +10 % (Hono better) | 55.9 / 57.4 | +2.7 % (within ±5 %) | 0.62 / 0.71 |
| Apple M4 Max | Node.js 26 | 27,661 (0.8 %) | 29,418 (1.2 %) | +6.4 % (Hono better) | 54.8 / 57.7 | +5.2 % (Hono worse) | 0.63 / 0.72 |
| Apple M4 Max | Bun | 33,591 (1.1 %) | 46,782 (0.8 %) | +39 % (Hono better) | 48.0 / 41.2 | −14 % (Hono better) | 0.53 / 0.48 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 12,789 (0.7 %) | 12,180 (1.4 %) | −4.8 % (within ±5 %) | 105.5 / 111.6 | +5.7 % (Hono worse) | 1.14 / 1.63 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 13,579 (0.5 %) | 12,855 (0.8 %) | −5.3 % (Hono worse) | 101.5 / 108.3 | +6.8 % (Hono worse) | 1.22 / 1.75 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 15,765 (0.9 %) | 21,477 (1.0 %) | +36 % (Hono better) | 90.3 / 73.5 | −19 % (Hono better) | 1.46 / 1.33 |

![Hono relative to Express](charts/express-vs-hono.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

Hono throughput as a share of Express on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 1.16 | 1.09 | 1.07 | 1.11 | 0.72 |
| Apple M4 Max | Node.js 26 | 1.17 | 1.09 | 1.05 | 1.13 | 0.68 |
| Apple M4 Max | Bun | 1.42 | 1.27 | 1.17 | 1.27 | 1.34 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 1.14 | 1.08 | 1.11 | 1.12 | 0.67 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 1.07 | 1.05 | 1.05 | 1.10 | 0.65 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 1.31 | 1.29 | 1.30 | 1.29 | 1.53 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Express @5k p50 / p99 / p99.9, ms | Hono @5k | Express @70 % p99 / p99.9, ms | Hono @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.07 / 0.62 / 0.82 | 0.07 / 0.71 / 1.12 | 1.05 / 2.80 | 3.06 / 7.49 |
| Apple M4 Max | Node.js 26 | 0.07 / 0.63 / 0.86 | 0.07 / 0.72 / 1.75 | 1.11 / 3.67 | 4.03 / 8.94 |
| Apple M4 Max | Bun | 0.06 / 0.53 / 1.55 | 0.06 / 0.48 / 0.89 | 1.30 / 3.08 | 1.93 / 6.17 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.13 / 1.14 / 1.90 | 0.13 / 1.63 / 3.19 | 3.01 / 7.95 | 4.57 / 10.94 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.12 / 1.22 / 2.27 | 0.14 / 1.75 / 4.18 | 2.42 / 5.37 | 7.71 / 18.24 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.11 / 1.46 / 2.60 | 0.10 / 1.33 / 2.83 | 4.20 / 8.66 | 5.06 / 8.85 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Express / Hono) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 95 / 90 | 145 / 167 | 157 / 145 |
| Apple M4 Max | Node.js 26 | 97 / 94 | 133 / 157 | 147 / 136 |
| Apple M4 Max | Bun | 66 / 55 | 135 / 104 | 133 / 101 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 97 / 92 | 138 / 158 | 335 / 301 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 97 / 94 | 127 / 143 | 319 / 300 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 64 / 53 | 127 / 98 | 281 / 217 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Express, req/s | Hono, req/s | Hono vs. Express (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Node.js 24 | 22,254 | 22,327 | +0.3 % (within ±5 %) | −16 % (Hono worse) |
| Apple M4 Max | native macOS | Bun | 27,279 | 30,732 | +13 % (Hono better) | +16 % (Hono better) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 13,971 | 13,372 | −4.3 % (within ±5 %) | −31 % (Hono worse) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 17,572 | 23,522 | +34 % (Hono better) | +54 % (Hono better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Express | 171 | express@5.3.0 | 66 | 8.1 |
| Hono | 192 | @hono/node-server@2.1.11, hono@4.13.23 | 3 | 7.3 |

## Context

- Express 5.3.0 (router 2.3.0) — middleware chain, `express.json` body parser per route, error-handling middleware.
- Hono 4.13.23 — Web-standard API. On Node.js it runs through `@hono/node-server` 2.1.11 (Web Request/Response adapter, defaults incl. `autoCleanupIncoming: true`); on Bun it runs natively on `Bun.serve`.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [express@node24-docker](../results/2026-12-01-m4max/docker/runs/express@node24-docker/), [hono@node24-docker](../results/2026-12-01-m4max/docker/runs/hono@node24-docker/), [express@node26-docker](../results/2026-12-01-m4max/docker/runs/express@node26-docker/), [hono@node26-docker](../results/2026-12-01-m4max/docker/runs/hono@node26-docker/), [express@bun-docker](../results/2026-12-01-m4max/docker/runs/express@bun-docker/), [hono@bun-docker](../results/2026-12-01-m4max/docker/runs/hono@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node24-docker/), [hono@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@node24-docker/), [express@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node26-docker/), [hono@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@node26-docker/), [express@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@bun-docker/), [hono@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/hono@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
