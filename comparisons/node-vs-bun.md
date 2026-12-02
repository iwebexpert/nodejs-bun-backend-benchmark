# Node.js vs. Bun: the same code on two runtimes

**Question.** How much faster is Bun than Node.js 24 on identical backend code, and for which frameworks?

Every implementation runs identical application code on Node.js 24 and Bun; the ratio isolates the runtime. Docker, mixed workload.

## Short answer

- Apple M4 Max: Bun / Node.js 24 throughput ×1.22 … ×1.65 (median ×1.31); CPU per request ×0.72 … ×0.90.
- AMD Ryzen 7 H 255 (KVM): Bun / Node.js 24 throughput ×1.17 … ×1.76 (median ×1.24); CPU per request ×0.66 … ×0.91.
- The gain depends more on the framework than on the platform: code on Bun's `node:http` compatibility layer gains ×1.2–1.3, Web-standard frameworks on native `Bun.serve` ×1.6–1.8.

![Bun vs. Node.js 24](../results/comparison-m4max-vs-amd-ryzen/charts/bun-vs-node24.svg)

## Ratios Bun / Node.js 24 (Docker)

| Implementation | Apple M4 Max: throughput | CPU/request | peak RSS | cold start | AMD Ryzen 7 H 255 (KVM): throughput | CPU/request | peak RSS | cold start |
|---|---|---|---|---|---|---|---|---|
| node:http | ×1.25 | ×0.90 | ×0.84 | ×0.77 | ×1.21 | ×0.85 | ×0.79 | ×0.82 |
| Express | ×1.30 | ×0.86 | ×0.93 | ×0.84 | ×1.23 | ×0.86 | ×0.91 | ×0.84 |
| Fastify | ×1.22 | ×0.88 | ×0.94 | ×0.97 | ×1.17 | ×0.91 | ×0.92 | ×0.92 |
| Hono | ×1.65 | ×0.72 | ×0.63 | ×0.70 | ×1.76 | ×0.66 | ×0.62 | ×0.72 |
| Elysia | ×1.59 | ×0.81 | ×0.65 | ×0.70 | ×1.76 | ×0.73 | ×0.63 | ×0.70 |
| h3 | ×1.32 | ×0.80 | ×0.55 | ×0.74 | ×1.39 | ×0.79 | ×0.59 | ×0.81 |
| NestJS + Express | ×1.32 | ×0.85 | ×0.94 | ×0.78 | ×1.24 | ×0.86 | ×0.94 | ×0.74 |
| NestJS + Fastify | ×1.28 | ×0.86 | ×0.93 | ×0.81 | ×1.23 | ×0.88 | ×0.92 | ×0.78 |
| NestJS + NodeAdapter | ×1.31 | ×0.85 | ×0.90 | ×0.75 | ×1.27 | ×0.90 | ×0.94 | ×0.73 |

## Native processes

| Platform | Environment | Implementation | Bun / Node.js 24, mixed |
|---|---|---|---|
| Apple M4 Max | native macOS | node:http | ×1.17 |
| Apple M4 Max | native macOS | Express | ×1.23 |
| Apple M4 Max | native macOS | Fastify | ×1.15 |
| Apple M4 Max | native macOS | Hono | ×1.38 |
| Apple M4 Max | native macOS | NestJS + Express | ×1.22 |
| Apple M4 Max | native macOS | NestJS + Fastify | ×1.15 |
| Apple M4 Max | native macOS | NestJS + NodeAdapter | ×1.19 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | node:http | ×1.20 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Express | ×1.26 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Fastify | ×1.18 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Hono | ×1.76 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | Elysia | ×1.78 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | h3 | ×1.42 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | NestJS + Express | ×1.22 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | NestJS + Fastify | ×1.17 |
| AMD Ryzen 7 H 255 (KVM) | native Linux | NestJS + NodeAdapter | ×1.21 |

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [node-http@node24-docker](../results/2026-12-01-m4max/docker/runs/node-http@node24-docker/), [node-http@bun-docker](../results/2026-12-01-m4max/docker/runs/node-http@bun-docker/), [express@node24-docker](../results/2026-12-01-m4max/docker/runs/express@node24-docker/), [express@bun-docker](../results/2026-12-01-m4max/docker/runs/express@bun-docker/), [fastify@node24-docker](../results/2026-12-01-m4max/docker/runs/fastify@node24-docker/), [fastify@bun-docker](../results/2026-12-01-m4max/docker/runs/fastify@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [node-http@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/node-http@node24-docker/), [node-http@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/node-http@bun-docker/), [express@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@node24-docker/), [express@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/express@bun-docker/), [fastify@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@node24-docker/), [fastify@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/fastify@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
