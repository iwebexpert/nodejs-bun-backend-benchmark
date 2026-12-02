# uWebSockets.js vs. node:http: throughput, CPU, latency and memory

**Question.** How much faster is a native C++ HTTP server than a minimal layer on Node.js's `node:http`?

Measured on two platforms — Apple M4 Max (ARM64, macOS + Docker Desktop) and AMD Ryzen 7 H 255 (x86-64, Linux KVM guest) — with identical application code, on Node.js 24, Node.js 26. Values compare **uWebSockets.js with node:http** on the same runtime and machine.

## Short answer

- uWebSockets.js delivers more throughput than node:http on every runtime and on both platforms: +23 % to +50 % (mixed workload, Docker).
- Server CPU per request at an equal 5,000 req/s, uWebSockets.js relative to node:http (negative = cheaper): Node.js 24 −17 % / −27 %; Node.js 26 −15 % / −21 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).
- Writes (POST /orders, closed model, 1 repetition), uWebSockets.js relative to node:http: Node.js 24 +49 % / +89 %; Node.js 26 +43 % / +65 % (Apple M4 Max / AMD Ryzen 7 H 255 (KVM)).

## Mixed workload (Docker)

Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.

| Platform | Runtime | node:http, req/s | uWebSockets.js, req/s | uWebSockets.js vs. node:http | CPU µs/request (node:http / uWebSockets.js) | CPU change | p99 @5k, ms (node:http / uWebSockets.js) |
|---|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 35,866 (0.6 %) | 45,677 (0.2 %) | +27 % (uWebSockets.js better) | 46.7 / 38.9 | −17 % (uWebSockets.js better) | 0.63 / 0.63 |
| Apple M4 Max | Node.js 26 | 37,835 (1.5 %) | 46,478 (0.4 %) | +23 % (uWebSockets.js better) | 44.9 / 38.0 | −15 % (uWebSockets.js better) | 0.66 / 0.65 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 16,785 (1.0 %) | 25,159 (1.9 %) | +50 % (uWebSockets.js better) | 87.1 / 63.5 | −27 % (uWebSockets.js better) | 1.17 / 1.19 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 18,277 (2.2 %) | 25,333 (0.5 %) | +39 % (uWebSockets.js better) | 83.0 / 65.6 | −21 % (uWebSockets.js better) | 1.25 / 1.23 |

![uWebSockets.js relative to node:http](charts/uwebsockets-vs-node-http.svg)

## Endpoint classes (Docker, closed model, 1 repetition)

uWebSockets.js throughput as a share of node:http on the same runtime; 1.00 = equal.

| Platform | Runtime | health | auth (GET /me) | catalog | orders read | orders write (POST) |
|---|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 2.07 | 1.49 | 1.30 | 1.40 | 1.49 |
| Apple M4 Max | Node.js 26 | 1.91 | 1.46 | 1.19 | 1.34 | 1.43 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 1.62 | 1.84 | 1.44 | 1.93 | 1.89 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 1.49 | 1.59 | 1.31 | 1.66 | 1.65 |

## Latency (Docker, open model)

From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration's own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.

| Platform | Runtime | node:http @5k p50 / p99 / p99.9, ms | uWebSockets.js @5k | node:http @70 % p99 / p99.9, ms | uWebSockets.js @70 % |
|---|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 0.06 / 0.63 / 0.82 | 0.06 / 0.63 / 0.87 | 1.24 / 3.92 | 1.36 / 4.64 |
| Apple M4 Max | Node.js 26 | 0.06 / 0.66 / 0.88 | 0.06 / 0.65 / 0.91 | 1.32 / 3.99 | 1.46 / 5.00 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 0.11 / 1.17 / 2.77 | 0.09 / 1.19 / 2.10 | 4.23 / 15.46 | 5.46 / 14.77 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 0.11 / 1.25 / 2.41 | 0.09 / 1.23 / 2.59 | 4.45 / 8.64 | 8.86 / 27.11 |

## Memory and cold start (Docker, 1 GiB limit)

| Platform | Runtime | Idle RSS, MiB (node:http / uWebSockets.js) | Peak RSS, MiB | Container start to first 200, ms |
|---|---|---|---|---|
| Apple M4 Max | Node.js 24 | 86 / 79 | 139 / 119 | 131 / 121 |
| Apple M4 Max | Node.js 26 | 89 / 80 | 125 / 104 | 125 / 117 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 24 | 88 / 81 | 134 / 119 | 278 / 260 |
| AMD Ryzen 7 H 255 (KVM) | Node.js 26 | 89 / 80 | 122 / 104 | 272 / 260 |

## Native processes (no container)

On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.

| Platform | Environment | Runtime | node:http, req/s | uWebSockets.js, req/s | uWebSockets.js vs. node:http (mixed) | orders write |
|---|---|---|---|---|---|---|
| AMD Ryzen 7 H 255 (KVM) | native Linux | Node.js 24 | 18,911 | 28,357 | +50 % (uWebSockets.js better) | +104 % (uWebSockets.js better) |

## Implementation footprint

Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | Production install, MiB |
|---|---|---|---|---|
| node:http | 224 | none | 1 | 5.9 |
| uWebSockets.js | 281 | uWebSockets.js@20.72.0 | 2 | 96.1 |

## Context

- node:http — a minimal hand-written HTTP layer (router, body reader, JSON writer, error handling) on Node.js's `node:http`; the baseline for Node.js frameworks. On Bun it runs on Bun's `node:http` compatibility layer.
- uWebSockets.js v20.72.0 — a native C++ HTTP server with a non-standard API, installed from a GitHub tag; not available on Bun.

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [node-http@node24-docker](../results/2026-12-01-m4max/docker/runs/node-http@node24-docker/), [uwebsockets@node24-docker](../results/2026-12-01-m4max/docker/runs/uwebsockets@node24-docker/), [node-http@node26-docker](../results/2026-12-01-m4max/docker/runs/node-http@node26-docker/), [uwebsockets@node26-docker](../results/2026-12-01-m4max/docker/runs/uwebsockets@node26-docker/)
- AMD Ryzen 7 H 255 (KVM): [node-http@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/node-http@node24-docker/), [uwebsockets@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/uwebsockets@node24-docker/), [node-http@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/node-http@node26-docker/), [uwebsockets@node26-docker](../results/2026-12-02-amd-ryzen/docker/runs/uwebsockets@node26-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
