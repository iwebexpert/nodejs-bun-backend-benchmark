# Docker vs. native: what a container costs on macOS and on Linux

**Question.** How much throughput does running the server in a Docker container cost compared with a native process?

## Short answer

- Apple M4 Max (native macOS): native / Docker ×0.64 … ×0.86 (mixed).
- AMD Ryzen 7 H 255 (KVM) (native Linux): native / Docker ×1.06 … ×1.15 (mixed).
- The sign differs between the platforms. On macOS the native path goes through the macOS network stack — in the calibration of the methodology pilot a trivial single-process server reached only ≈ 47k req/s there, an observed limit of that setup rather than of macOS in general — while Docker Desktop runs Linux in a VM; on Linux native and Docker share the kernel and the vCPUs.
- On Linux the difference combines the container network path (veth/bridge), the 1 GiB memory limit (V8 heap sizing), cgroup accounting and the placement of the load generator — it is not a pure "cost of containerisation". Without a memory limit Node.js uses 1.5–2.3× more RSS.

![Docker vs. native](../results/comparison-m4max-vs-amd-ryzen/charts/docker-vs-native.svg)

## All configurations measured in both environments

| Platform | Configuration | Docker req/s | Native req/s | Native / Docker (mixed) | Native / Docker (health) |
|---|---|---|---|---|---|
| Apple M4 Max | node:http @ Node.js 24 | 35,866 | 25,807 | ×0.72 | — |
| Apple M4 Max | node:http @ Bun | 44,663 | 30,311 | ×0.68 | — |
| Apple M4 Max | Bun.serve @ Bun | 51,348 | 32,990 | ×0.64 | — |
| Apple M4 Max | Express @ Node.js 24 | 25,760 | 22,254 | ×0.86 | — |
| Apple M4 Max | Express @ Bun | 33,591 | 27,279 | ×0.81 | — |
| Apple M4 Max | Fastify @ Node.js 24 | 35,713 | 26,054 | ×0.73 | — |
| Apple M4 Max | Fastify @ Bun | 43,584 | 30,007 | ×0.69 | — |
| Apple M4 Max | Hono @ Node.js 24 | 28,416 | 22,327 | ×0.79 | — |
| Apple M4 Max | Hono @ Bun | 46,782 | 30,732 | ×0.66 | — |
| Apple M4 Max | NestJS + Express @ Node.js 24 | 24,449 | 20,262 | ×0.83 | — |
| Apple M4 Max | NestJS + Express @ Bun | 32,247 | 24,619 | ×0.76 | — |
| Apple M4 Max | NestJS + Fastify @ Node.js 24 | 27,442 | 22,451 | ×0.82 | — |
| Apple M4 Max | NestJS + Fastify @ Bun | 35,057 | 25,870 | ×0.74 | — |
| Apple M4 Max | NestJS + NodeAdapter @ Node.js 24 | 28,042 | 22,633 | ×0.81 | — |
| Apple M4 Max | NestJS + NodeAdapter @ Bun | 36,782 | 26,841 | ×0.73 | — |
| AMD Ryzen 7 H 255 (KVM) | node:http @ Node.js 24 | 16,785 | 18,911 | ×1.13 | ×1.16 |
| AMD Ryzen 7 H 255 (KVM) | node:http @ Bun | 20,390 | 22,783 | ×1.12 | ×1.19 |
| AMD Ryzen 7 H 255 (KVM) | Bun.serve @ Bun | 24,935 | 26,366 | ×1.06 | ×1.19 |
| AMD Ryzen 7 H 255 (KVM) | uWebSockets.js @ Node.js 24 | 25,159 | 28,357 | ×1.13 | ×1.21 |
| AMD Ryzen 7 H 255 (KVM) | ultimate-express @ Node.js 24 | 14,963 | 16,431 | ×1.10 | ×1.53 |
| AMD Ryzen 7 H 255 (KVM) | Express @ Node.js 24 | 12,789 | 13,971 | ×1.09 | ×1.13 |
| AMD Ryzen 7 H 255 (KVM) | Express @ Bun | 15,765 | 17,572 | ×1.11 | ×1.16 |
| AMD Ryzen 7 H 255 (KVM) | Fastify @ Node.js 24 | 17,194 | 18,943 | ×1.10 | ×1.17 |
| AMD Ryzen 7 H 255 (KVM) | Fastify @ Bun | 20,090 | 22,302 | ×1.11 | ×1.16 |
| AMD Ryzen 7 H 255 (KVM) | Hono @ Node.js 24 | 12,180 | 13,372 | ×1.10 | ×1.09 |
| AMD Ryzen 7 H 255 (KVM) | Hono @ Bun | 21,477 | 23,522 | ×1.10 | ×1.16 |
| AMD Ryzen 7 H 255 (KVM) | Elysia @ Node.js 24 | 13,506 | 14,608 | ×1.08 | ×1.14 |
| AMD Ryzen 7 H 255 (KVM) | Elysia @ Bun | 23,795 | 26,060 | ×1.10 | ×1.16 |
| AMD Ryzen 7 H 255 (KVM) | h3 @ Node.js 24 | 12,691 | 13,921 | ×1.10 | ×1.16 |
| AMD Ryzen 7 H 255 (KVM) | h3 @ Bun | 17,644 | 19,709 | ×1.12 | ×1.17 |
| AMD Ryzen 7 H 255 (KVM) | NestJS + Express @ Node.js 24 | 10,445 | 11,671 | ×1.12 | ×1.15 |
| AMD Ryzen 7 H 255 (KVM) | NestJS + Express @ Bun | 12,919 | 14,294 | ×1.11 | ×1.11 |
| AMD Ryzen 7 H 255 (KVM) | NestJS + Fastify @ Node.js 24 | 11,813 | 13,579 | ×1.15 | ×1.21 |
| AMD Ryzen 7 H 255 (KVM) | NestJS + Fastify @ Bun | 14,539 | 15,937 | ×1.10 | ×1.14 |
| AMD Ryzen 7 H 255 (KVM) | NestJS + NodeAdapter @ Node.js 24 | 12,255 | 14,002 | ×1.14 | ×1.15 |
| AMD Ryzen 7 H 255 (KVM) | NestJS + NodeAdapter @ Bun | 15,554 | 16,962 | ×1.09 | ×1.12 |

## Method, data and limitations

- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).
- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.
- **Interpretation threshold.** Differences below ±5 % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.
- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.
- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.

Raw data:

- Apple M4 Max: [node-http@node24-docker](../results/2026-12-01-m4max/docker/runs/node-http@node24-docker/), [bun-serve@bun-docker](../results/2026-12-01-m4max/docker/runs/bun-serve@bun-docker/)
- AMD Ryzen 7 H 255 (KVM): [node-http@node24-docker](../results/2026-12-02-amd-ryzen/docker/runs/node-http@node24-docker/), [bun-serve@bun-docker](../results/2026-12-02-amd-ryzen/docker/runs/bun-serve@bun-docker/)

Full reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md) · [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)

<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>
