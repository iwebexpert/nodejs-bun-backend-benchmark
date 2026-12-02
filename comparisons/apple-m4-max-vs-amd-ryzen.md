# Apple M4 Max vs. AMD Ryzen 7 H 255: do backend benchmark results transfer between ARM64 and x86-64?

**Question.** If a framework or runtime is faster on one machine, is it faster on another? What changes and what stays?

## Short answer

- The order is stable: Spearman ρ = 0.96 over 32 Docker configurations (mixed workload).
- The absolute level differs: the KVM guest on the Ryzen 7 H 255 delivers ×0.45 of the M4 Max throughput (×0.40 … ×0.55).
- Native HTTP stacks (uWebSockets.js, Bun.serve) lose less on the x86 guest, JavaScript-heavy layers (NestJS, Web-standard frameworks on Node.js) lose more.
- Memory is almost platform-independent; cold start is about 2× slower on the x86 guest.
- The AMD machine is a KVM guest without host-level vCPU pinning, not bare metal; differences cannot be attributed to the CPUs alone.

![Rank stability](../results/comparison-m4max-vs-amd-ryzen/charts/rank-stability.svg)

![Throughput relative to node:http](../results/comparison-m4max-vs-amd-ryzen/charts/throughput-normalized.svg)

## Throughput ratio per configuration

| Configuration | Apple M4 Max, req/s | AMD Ryzen 7 H 255 (KVM), req/s | AMD Ryzen 7 H 255 (KVM) / Apple M4 Max |
|---|---|---|---|
| node:http @ Node.js 24 | 35,866 | 16,785 | ×0.47 |
| node:http @ Node.js 26 | 37,835 | 18,277 | ×0.48 |
| node:http @ Bun | 44,663 | 20,390 | ×0.46 |
| Bun.serve @ Bun | 51,348 | 24,935 | ×0.49 |
| uWebSockets.js @ Node.js 24 | 45,677 | 25,159 | ×0.55 |
| uWebSockets.js @ Node.js 26 | 46,478 | 25,333 | ×0.55 |
| ultimate-express @ Node.js 24 | 33,282 | 14,963 | ×0.45 |
| ultimate-express @ Node.js 26 | 31,773 | 14,379 | ×0.45 |
| Express @ Node.js 24 | 25,760 | 12,789 | ×0.50 |
| Express @ Node.js 26 | 27,661 | 13,579 | ×0.49 |
| Express @ Bun | 33,591 | 15,765 | ×0.47 |
| Fastify @ Node.js 24 | 35,713 | 17,194 | ×0.48 |
| Fastify @ Node.js 26 | 37,195 | 18,231 | ×0.49 |
| Fastify @ Bun | 43,584 | 20,090 | ×0.46 |
| Hono @ Node.js 24 | 28,416 | 12,180 | ×0.43 |
| Hono @ Node.js 26 | 29,418 | 12,855 | ×0.44 |
| Hono @ Bun | 46,782 | 21,477 | ×0.46 |
| Elysia @ Node.js 24 | 31,344 | 13,506 | ×0.43 |
| Elysia @ Node.js 26 | 32,286 | 14,019 | ×0.43 |
| Elysia @ Bun | 49,858 | 23,795 | ×0.48 |
| h3 @ Node.js 24 | 29,664 | 12,691 | ×0.43 |
| h3 @ Node.js 26 | 31,300 | 13,500 | ×0.43 |
| h3 @ Bun | 39,255 | 17,644 | ×0.45 |
| NestJS + Express @ Node.js 24 | 24,449 | 10,445 | ×0.43 |
| NestJS + Express @ Node.js 26 | 26,474 | 11,105 | ×0.42 |
| NestJS + Express @ Bun | 32,247 | 12,919 | ×0.40 |
| NestJS + Fastify @ Node.js 24 | 27,442 | 11,813 | ×0.43 |
| NestJS + Fastify @ Node.js 26 | 29,303 | 13,105 | ×0.45 |
| NestJS + Fastify @ Bun | 35,057 | 14,539 | ×0.41 |
| NestJS + NodeAdapter @ Node.js 24 | 28,042 | 12,255 | ×0.44 |
| NestJS + NodeAdapter @ Node.js 26 | 29,701 | 13,305 | ×0.45 |
| NestJS + NodeAdapter @ Bun | 36,782 | 15,554 | ×0.42 |

Full analysis: [cross-platform report](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) and [generated tables](../results/comparison-m4max-vs-amd-ryzen/tables.md).

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [node-http@node24-docker](../results/2026-12-01-m4max/docker/runs/node-http@node24-docker/), [uwebsockets@node24-docker](../results/2026-12-01-m4max/docker/runs/uwebsockets@node24-docker/), [bun-serve@bun-docker](../results/2026-12-01-m4max/docker/runs/bun-serve@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [node-http@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/node-http@node24-docker/), [uwebsockets@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/uwebsockets@node24-docker/), [bun-serve@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/bun-serve@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
