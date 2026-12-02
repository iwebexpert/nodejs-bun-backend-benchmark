# Express vs. Fastify: throughput, CPU, latency and memory

**Question.** How much throughput and CPU does Fastify save compared with Express 5 — on Node.js 24, Node.js 26 and Bun?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26, Bun. Values compare **Fastify with Express** on the same runtime and machine.

## Short answer

- Fastify delivers more throughput than Express on every runtime and on both platforms: +27 % to +39 % (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, Fastify relative to Express (negative = cheaper): Node.js 24 −14 % / −20 %; Node.js 26 −14 % / −17 %; Bun −12 % / −14 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), Fastify relative to Express: Node.js 24 +36 % / +49 %; Node.js 26 +36 % / +54 %; Bun +26 % / +49 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | Express, req/s | Fastify, req/s | Fastify vs. Express | CPU µs/request (Express / Fastify) | CPU change | p99 @5k, ms (Express / Fastify) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 25,760 (1.7 %) | 35,713 (1.0 %) | +39 % (Fastify better) | 55.9 / 47.9 | −14 % (Fastify better) | 0.62 / 0.61 |
| Apple M4 Max | Node.js 26 | 27,661 (0.8 %) | 37,195 (0.3 %) | +34 % (Fastify better) | 54.8 / 47.4 | −14 % (Fastify better) | 0.63 / 0.63 |
| Apple M4 Max | Bun | 33,591 (1.1 %) | 43,584 (0.6 %) | +30 % (Fastify better) | 48.0 / 42.3 | −12 % (Fastify better) | 0.53 / 0.52 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 12,789 (0.7 %) | 17,194 (0.8 %) | +34 % (Fastify better) | 105.5 / 84.5 | −20 % (Fastify better) | 1.14 / 1.08 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 13,579 (0.5 %) | 18,231 (0.9 %) | +34 % (Fastify better) | 101.5 / 83.9 | −17 % (Fastify better) | 1.22 / 1.15 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 15,765 (0.9 %) | 20,090 (1.7 %) | +27 % (Fastify better) | 90.3 / 77.3 | −14 % (Fastify better) | 1.46 / 1.35 |

![Fastify relative to Express](charts/express-vs-fastify.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

Fastify throughput as a share of Express on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 1.45 | 1.29 | 1.21 | 1.44 | 1.36 |
| Apple M4 Max | Node.js 26 | 1.48 | 1.26 | 1.23 | 1.41 | 1.36 |
| Apple M4 Max | Bun | 1.20 | 1.12 | 1.15 | 1.18 | 1.26 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 1.35 | 1.39 | 1.43 | 1.56 | 1.49 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 1.33 | 1.40 | 1.38 | 1.61 | 1.54 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 1.20 | 1.23 | 1.27 | 1.23 | 1.49 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | Express @5k p50 / p99 / p99.9, ms | Fastify @5k | Express @70 % p99 / p99.9, ms | Fastify @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.07 / 0.62 / 0.82 | 0.06 / 0.61 / 0.78 | 1.05 / 2.80 | 1.36 / 5.09 |
| Apple M4 Max | Node.js 26 | 0.07 / 0.63 / 0.86 | 0.06 / 0.63 / 0.86 | 1.11 / 3.67 | 1.36 / 6.45 |
| Apple M4 Max | Bun | 0.06 / 0.53 / 1.55 | 0.06 / 0.52 / 0.91 | 1.30 / 3.08 | 1.62 / 5.76 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.13 / 1.14 / 1.90 | 0.11 / 1.08 / 1.81 | 3.01 / 7.95 | 4.95 / 18.06 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.12 / 1.22 / 2.27 | 0.11 / 1.15 / 2.18 | 2.42 / 5.37 | 5.21 / 14.80 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 0.11 / 1.46 / 2.60 | 0.10 / 1.35 / 2.57 | 4.20 / 8.66 | 5.23 / 9.98 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (Express / Fastify) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 95 / 93 | 145 / 147 | 157 / 162 |
| Apple M4 Max | Node.js 26 | 97 / 94 | 133 / 133 | 147 / 175 |
| Apple M4 Max | Bun | 66 / 69 | 135 / 138 | 133 / 157 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 97 / 95 | 138 / 143 | 335 / 353 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 97 / 95 | 127 / 126 | 319 / 348 |
| AMD Ryzen 7 H 255 (KVM) | Bun | 64 / 68 | 127 / 132 | 281 / 325 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | Express, req/s | Fastify, req/s | Fastify vs. Express (mixed) | orders write |
|---|---|---|---|---|---|---|
| Apple M4 Max | native macOS | Node.js 24 | 22,254 | 26,054 | +17 % (Fastify better) | +27 % (Fastify better) |
| Apple M4 Max | native macOS | Bun | 27,279 | 30,007 | +10.0 % (Fastify better) | +15 % (Fastify better) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 13,971 | 18,943 | +36 % (Fastify better) | +56 % (Fastify better) |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Bun | 17,572 | 22,302 | +27 % (Fastify better) | +48 % (Fastify better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| Express | 171 | express@5.3.0 | 66 | 8.1 |
| Fastify | 223 | fastify@5.12.8 | 49 | 14.1 |

## Context

- Express 5.3.0 (router 2.3.0) — middleware chain, `express.json` body parser per route, error-handling middleware.
- Fastify 5.12.8 — encapsulated plugins, find-my-way router, `setValidatorCompiler` with the shared Zod schemas.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [express@node24-docker](../results/2026-12-01-m4max/docker/runs/express@node24-docker/), [fastify@node24-docker](../results/2026-12-01-m4max/docker/runs/fastify@node24-docker/), [express@node26-docker](../results/2026-12-01-m4max/docker/runs/express@node26-docker/), [fastify@node26-docker](../results/2026-12-01-m4max/docker/runs/fastify@node26-docker/), [express@bun-docker](../results/2026-12-01-m4max/docker/runs/express@bun-docker/), [fastify@bun-docker](../results/2026-12-01-m4max/docker/runs/fastify@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node24-docker/), [fastify@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node24-docker/), [express@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node26-docker/), [fastify@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node26-docker/), [express@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@bun-docker/), [fastify@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
