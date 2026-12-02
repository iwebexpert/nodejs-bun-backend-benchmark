# Node.js and Bun HTTP frameworks on Apple M4 Max (Mac Studio), 30 Nov – 1 Dec 2026

Study ID: `2026-12-01-m4max`. Every number in this report comes from the files in this directory:
- [analysis/tables.md](analysis/tables.md) — generated from the raw records by `bench/src/report/analyze.ts`;
- [docker/summary.md](docker/summary.md), [native/summary.md](native/summary.md) — harness summaries.

The raw data of the Express methodology pilot (30 Nov 2026) are not part of the repository; its findings are described in [docs/methodology.md](../../docs/methodology.md).

The follow-up study on x86-64 is [../2026-12-02-amd-ryzen/REPORT.md](../2026-12-02-amd-ryzen/REPORT.md); the cross-platform analysis and the final recommendations are in [../comparison-m4max-vs-amd-ryzen/REPORT.md](../comparison-m4max-vs-amd-ryzen/REPORT.md).

**How to read this report.** Statements are labelled:
- **Measured** — a measured value or a direct consequence of the tables;
- **Interpretation** — an explanation consistent with the data but not tested by a separate experiment;
- **Hypothesis** — an assumption that needs a test; the proposed test is given next to it.

**Interpretation threshold.** Within this session the between-repetition coefficient of variation (CV) of mixed throughput is 0.1–2.4 % in Docker (4.7 % for ultimate-express on Node.js 24) and 0.2–0.6 % natively. Therefore:
- differences below 5 % between configurations are treated as **not distinguishable** with this design. This is a practical interpretation threshold, not a formal statistical equivalence test;
- across sessions (different days, different code revisions) differences below about 10 % are not treated as established (§ 5.3).

---

## 0. Summary

1. **Measured.** All 47 configurations (32 Docker + 15 native) were measured completely.
   - 476 main runs, including 2 supplementary repetitions; 0 invalid groups; 1 remark (in-run drift −5.3 %).
   - 369.1 million requests in measurement windows; no response with an unexpected status.
   - Contract tests 74/74 and response equivalence 4,038/4,038 for every configuration.
2. **Measured (Docker, one server process, 2 vCPUs).** The order of mixed-workload throughput is stable across the three runtimes.
   - Fastest: the low-level servers (uWebSockets.js on Node.js, Bun.serve on Bun).
   - Next: node:http and Fastify, then the Web-standard frameworks and NestJS.
   - Slowest: Express and NestJS + Express.
3. **Measured.** On identical code Bun is ×1.22–1.65 faster than Node.js 24 and uses 10–28 % less CPU per request.
   - The largest gains are for the Web-standard frameworks: Hono ×1.65, Elysia ×1.59.
   - Node.js 26 vs. Node.js 24: ×1.02–1.08, i.e. around the interpretation threshold. Exception: ultimate-express (×0.95).
4. **Measured.** Fastify delivers the same throughput as node:http on every runtime (−0.4 to −2.4 %). Its CPU per request at 5,000 req/s is 0.5–5.7 % higher; the largest gap, on Node.js 26, is within the 6 % run-to-run variation of that node:http measurement.
   - Its measured cost is comparable to the cost of the minimal hand-written HTTP layer that the node:http implementation itself contains; it is not "zero overhead".
   - Express costs −25…−28 % throughput and +6…+10 µs of CPU per request.
5. **Measured.** NestJS costs −18…−32 % relative to node:http.
   - The NodeAdapter and Fastify adapters differ by ≤ 2 % on Node.js (within the threshold); the Express adapter is 8–13 % slower than both.
   - The NestJS layer itself adds +5…+11 µs of CPU per request with any adapter.
6. **Measured.** At an equal moderate load (5,000 req/s ≈ 10–20 % of capacity) all 32 Docker configurations keep p99 within 0.48–0.88 ms on this machine. *Follow-up:* on the AMD guest the same load gave 1.08–2.60 ms, so the sub-millisecond range is specific to the M4 Max.
   - The p99 spread between the best and the worst is 0.41 ms.
   - **Interpretation:** for services far from saturation the framework choice changes p99 on this machine only by tenths of a millisecond; what matters is CPU cost (≈ infrastructure cost) and behaviour near saturation.
7. **Unexpected.**
   - Hono on Node.js handles POST /orders at half the speed of node:http (−47…−49 %); on Bun it is on par with node:http.
   - h3 is slow on writes on every runtime (−33…−44 %).
   - NestJS on Node.js 24 shows p99.9 tails of 12–16 ms at 70 % load (4–5 ms on Node.js 26). *Follow-up:* the AMD study did not reproduce the Node.js 26 improvement, and GC pauses as the main explanation were not supported there ([AMD report § 8.4](../2026-12-02-amd-ryzen/REPORT.md#84-nestjs-tails-on-nodejs-24)).
8. **Native macOS** is a secondary environment.
   - Differences between frameworks are compressed 1.5–2× there: the cost of the OS network path is added to every request.
   - Native macOS numbers must not be read as the limit of a framework or a runtime.

---

## 1. Course of the study

| Stage | Start (UTC) | Duration | Result |
|---|---|---|---|
| preflight (waiting for a settled system) | 23:17:47 | 6 min | load 1.97 / 3.35 / 4.35 |
| build (offline install, `tsc -b`, 7 unit tests) | 23:23:47 | < 1 s (incremental, up to date) | ok |
| ready-check (5 configurations, short runs) | 23:23:48 | 2.5 min | all PASS |
| docker (main series, 32 configurations) | 23:26:17 | 337.2 min (5 h 37 min) | 384 runs, 0 failures, 0 retries |
| native (15 configurations) | 05:03:30 | 75.8 min (1 h 16 min) | 90 runs, 0 failures |
| supplement (automatic, rule-based) | 06:19:16 | 2.3 min | +2 repetitions for `nestjs-express@node24-docker` |
| static (complexity and dependency metrics) | 06:21:33 | 0.3 min | ok |
| report (summary + analyze) | 06:21:53 | < 1 min | ok |

- The unattended cycle took **7 h 04 min**: 23:17:47Z → 06:21:53Z (02:17 → 09:22 local time, UTC+3).
- The budget was 8.5 h; about 85 minutes were left.
- Orchestrator: [bench/src/study/run-study.ts](../../bench/src/study/run-study.ts). Stage state: [study-state.json](study-state.json). Logs: [logs/](logs/). Per-minute monitoring: [monitor.ndjson](monitor.ndjson).

## 2. Environment and versions

| Component | Value |
|---|---|
| Machine | Mac Studio, Apple M4 Max: 14 logical CPUs (10 performance + 4 efficiency cores), 36 GiB RAM, mains power, Low Power Mode off |
| OS | macOS 26.7.1 (Darwin 25.6.0), arm64 |
| Docker | Docker Desktop, Engine 29.10.1, kernel 7.0.14-linuxkit, VM: 14 vCPUs / 7.75 GiB, cgroup v2 |
| Node.js | 24.22.3 (native and Docker `node:24.22.3-trixie-slim`); 26.13.1 in Docker only (`node:26.13.1-trixie-slim`) |
| Bun | 1.4.5 (native `1.4.5+826ef2a6f`; Docker `oven/bun:1.4.5-slim`, revision inside the image not recorded) |
| TypeScript | 7.0.2 (the only compiler; ESM) |
| Frameworks | express 5.3.0; fastify 5.12.8; hono 4.13.23 + @hono/node-server 2.1.11; elysia 1.4.32 + @elysiajs/node 1.4.5; h3 2.0.8; @nestjs/* 12.6.3 (platform-express / -fastify / -node); ultimate-express 2.2.4; uWebSockets.js v20.72.0 (GitHub tag) |
| Shared dependencies | zod 4.6.7 (validation in every implementation); JWT HS256 on `node:crypto` |
| Load generator | project-specific: undici 8.14.0 + worker_threads + hdr-histogram-js 3.0.1; 4 workers, 64 connections |

- Isolation in Docker:
  - server — `--cpuset-cpus 2-3`, 1 GiB;
  - load generator — `--cpuset-cpus 6-11`;
  - these are vCPUs of the Docker Desktop VM; their placement on performance or efficiency cores of the host is not controlled.
- Native macOS: no CPU pinning (macOS has no affinity API).
- Full environment description, including image IDs: [docker/environment.json](docker/environment.json), [native/environment.json](native/environment.json). Base images were resolved from tags at build time (no digest pinning in this study).
- Source provenance: this study ran before the first commit of the repository (`git.commit` is `null` in `environment.json`); see [docs/reproducibility.md](../../docs/reproducibility.md).

## 3. Scope and completeness

| | Docker | Native | Total |
|---|---|---|---|
| Configurations (implementation × runtime) | 32 | 15 | 47 |
| Main runs | 384 + 2 supplementary | 90 | 476 |
| Groups (configuration × scenario) | 256 | 45 | 301 |
| Contract checks (74 per configuration) | 32 × 74, all PASS | 15 × 74, all PASS | 3,478 |
| Responses compared with the golden transcript (4,038 per configuration) | all identical | all identical | 189,786 |
| Cold-start samples (5 per configuration) | 160 | 75 | 235 |
| Requests in measurement windows / in warm-ups | | | 369,148,663 / 385,409,955 |

Auxiliary runs: 10 ready-check runs (797,822 requests), not part of any comparison table. Unified definitions and totals for both studies: [results/STATISTICS.md](../STATISTICS.md).

- **Docker scenarios** (per configuration):
  - mixed, closed model, warm-up 30 s, window 30 s, 3 repetitions;
  - 5 endpoint classes (health, auth-me, catalog, orders-read, orders-write), warm-up 20 s, window 15 s, 1 repetition;
  - mixed, open model at 5,000 req/s, 2 repetitions;
  - mixed, open model at 70 % of the configuration's own maximum, 2 repetitions.
- **Native scenarios:**
  - mixed, 3 repetitions;
  - orders-write, 1 repetition;
  - open model at 5,000 req/s, 2 repetitions.
- Repetitions are shuffled (seeds 20261201 / 20261202) and interleaved across configurations; every run uses a fresh process or container.
- Plans: [bench/plans/full-docker.json](../../bench/plans/full-docker.json), [bench/plans/full-native.json](../../bench/plans/full-native.json), [plans/supplement-docker.json](plans/supplement-docker.json).
- Native matrix: 8 implementations (node:http, Bun.serve, Express, Fastify, Hono, NestJS × 3) on Node.js 24 and Bun; Bun.serve exists on Bun only, hence 15 configurations.
- Elysia, h3, ultimate-express and uWebSockets.js were measured in Docker only.
- uWebSockets.js and ultimate-express do not support Bun (native uWS add-on).
- Nothing is missing: no configuration was excluded, no run was lost. The logs contain no ERROR, WARNING or FATAL lines.

## 4. Method (short version)

Full description: [docs/methodology.md](../../docs/methodology.md); API contract: [docs/api-contract.md](../../docs/api-contract.md).

- **Application.** Order Lab — an in-memory order-management API:
  - product catalogue;
  - JWT authentication;
  - roles;
  - Zod validation;
  - pricing in integer cents with banker's rounding;
  - RFC 9457 problem responses.

  The business logic is shared (`@nbb/shared`); the implementations differ only in the HTTP layer.
- **mixed** — a weighted mix of endpoints, including ≈ 17 % POST requests with a body and ≈ 10 % expected 400/401/403/404 errors.
- **Closed model.** 64 connections without think time; measures the maximum throughput of one process.
- **Open model:**
  - constant arrival rate;
  - latency is measured from the intended send time (coordinated-omission corrected).
- **Server CPU and memory.** CPU per request from `/proc/1` in the container or `ps` natively; RSS idle, peak and 3 s after the load.
- **Invalidity criteria:**
  - error rate > 0.1 %;
  - unfinished requests > 0;
  - started vs. completed throughput differing by > 0.5 %;
  - open model: less than 99 % of the offered rate, or generator dispatch lag p99 > 0.5 ms.
- **Lower bound** (marked "≥"): in the closed model, generator event-loop utilisation (ELU) > 0.85 or server < 0.9 core.
- **Remark:** in-run drift > 5 %.

## 5. Stability

### 5.1. Repeatability within the session

- **Measured:**
  - between-repetition CV of mixed throughput: Docker 0.1–2.4 %, except ultimate-express@Node.js 24 (4.7 %); native 0.2–0.6 %;
  - within-run CV (per-second series of the window): ≤ 3.3 % (Docker), ≤ 1.1 % (native).
- **Interpretation.** Native macOS measurements repeat better than Docker Desktop (no VM layer), but they measure a different path (§ 9).

### 5.2. Warm-up

- **Measured, Docker (30 s warm-up).** Difference between the last 5 s of the warm-up and the measurement window: maximum 4.7 % (node:http@Node.js 26); > 3 % for 3 configurations; ≤ 2.5 % for the rest.
- **Measured, native (20 s warm-up).** All ≤ 0.9 %.
- **Interpretation.** The warm-up is long enough. The JIT converges before the end of the warm-up; the residual variation in Docker is of the order of the VM noise.

### 5.3. Reproducibility across sessions (pilot of 30 Nov vs. this study, Express, mixed)

The pilot values come from its summary; the pilot's raw data are not published, so this table is for reference only and cannot be checked against files in this repository.

| Configuration | Pilot, req/s (5 reps) | This study, req/s (3 reps) | Difference |
|---|---|---|---|
| Express @ Node.js 24, Docker | 25,068 | 25,760 | +2.8 % |
| Express @ Node.js 26, Docker | 26,335 | 27,661 | +5.0 % |
| Express @ Bun, Docker | 29,662 | 33,591 | **+13.2 %** |
| Express @ Node.js 24, native | 21,610 | 22,254 | +3.0 % |
| Express @ Bun, native | 26,456 | 27,279 | +3.1 % |

- **Measured.** A systematic shift of about +3 % and an outlier of +13 % for Express@Bun in Docker, a configuration with a pilot CV of 4.7 %.
- **Interpretation.** Between the sessions the code changed (central contract fixes), Docker Engine changed (29.9.3 → 29.10.1) and the background state of the host differed. A cross-session difference of up to about 10 % is therefore not established.
- **Consequence.** Comparisons in this report are made **within one session only**: all 47 configurations were measured interleaved in a single night.

### 5.4. Thermal state and background load

- **Measured:**
  - 424 per-minute samples of `pmset -g therm`: no thermal or performance warning;
  - host load average: median ≈ 3, maximum 6.4 (14 logical CPUs).

## 6. Limits of the generator and the environment

- **Load generator, closed model.**
  - **Measured.** Maximum generator ELU: 0.22 in mixed. The heaviest load was health: 0.81 for uWebSockets.js (252–260 k req/s), below the 0.85 threshold.
  - **Interpretation.** In mixed the generator has at least 4× headroom. The uWS health values are close to the generator limit and should be read as "at least".
- **Load generator, open model.**
  - **Measured.**
    - Dispatch lag p99 ≤ 0.011 ms at 5,000 req/s and ≤ 0.126 ms at 70 % (limit 0.5 ms).
    - Share of requests that waited for a free connection ≤ 1.6 %.
    - The offered rate was reached in every group.
    - ELU = 1.0 is expected in the open model: the dispatcher spins for scheduling precision, so ELU is not a saturation indicator there.
- **Server.**
  - **Measured.** In the closed model the server uses 0.98–1.32 cores: one JavaScript thread is saturated, helper threads (GC, libuv, Bun's threads) use part of the second vCPU.
  - **Interpretation.** All numbers are the capacity of one process. Clustering, multi-threading and replicas were out of scope.
- **Docker Desktop.** Linux runs in a VM; network and CPU are virtualised; the host's performance and efficiency cores are not pinned. Absolute numbers on bare-metal Linux will differ.
- **Native macOS.**
  - **Measured (methodology pilot, [docs/methodology.md](../../docs/methodology.md)).** In the pilot's calibration a trivial server reached ≈ 47 k req/s natively on this machine while neither the server nor the load generator was CPU-bound — the observed limit of that setup, not a general limit of macOS.
  - **Interpretation.** The best native result here (33 k req/s, Bun.serve) is below the cap, but the cost of the OS network path is part of every request and compresses the differences (§ 10). Native macOS results are **not** the limit of a framework or a runtime.
- **No I/O.** The workload is CPU-bound and in-memory: no database, cache or external calls. In a real service with I/O the HTTP layer is a smaller share of the request time, and so are the differences between frameworks.

## 7. Invalid and questionable results

- **Invalid groups: 0. Lower-bound results: 0.**
- **Remarks: 1.** `nestjs-express@node24-docker`, mixed: in-run drift −5.3 %.
  - The orchestrator added 2 repetitions automatically (5 in total).
  - Final median 24,449 req/s, CV 0.8 %.
  - The drift remark is kept; the value is used; the ranking does not change.
- **Unreliable tails.** The between-repetition CV of p99 at 70 % load reaches 9–27 % (Hono, h3, NestJS, uWS). p99 and p99.9 at 70 % are compared only for large differences (≥ 1.5×).
- **Endpoint classes** were measured with 1 repetition. Differences < 10 % in those tables are not interpreted.

---

## 8. Docker results (primary environment)

### 8.1. Throughput, mixed, closed model

![Docker mixed throughput](analysis/charts/docker-mixed-throughput.svg)

| Implementation | Node.js 24 | Node.js 26 | Bun |
|---|---|---|---|
| node:http | 35,866 (0.6 %) | 37,835 (1.5 %) | 44,663 (0.1 %) |
| Bun.serve | — | — | **51,348** (0.2 %) |
| uWebSockets.js | **45,677** (0.2 %) | **46,478** (0.4 %) | — |
| ultimate-express | 33,282 (4.7 %) | 31,773 (0.9 %) | — |
| Express | 25,760 (1.7 %) | 27,661 (0.8 %) | 33,591 (1.1 %) |
| Fastify | 35,713 (1.0 %) | 37,195 (0.3 %) | 43,584 (0.6 %) |
| Hono | 28,416 (0.1 %) | 29,418 (1.2 %) | 46,782 (0.8 %) |
| Elysia | 31,344 (1.7 %) | 32,286 (0.9 %) | 49,858 (0.7 %) |
| h3 | 29,664 (0.6 %) | 31,300 (0.8 %) | 39,255 (0.2 %) |
| NestJS + Express | 24,449 (0.8 %) ~ | 26,474 (1.5 %) | 32,247 (0.8 %) |
| NestJS + Fastify | 27,442 (2.1 %) | 29,303 (1.1 %) | 35,057 (0.2 %) |
| NestJS + NodeAdapter | 28,042 (2.4 %) | 29,701 (0.6 %) | 36,782 (0.6 %) |

Median req/s; between-repetition CV in parentheses; "~" — drift remark.

**Groups within the 5 % interpretation threshold (measured):**

| Runtime | Groups in descending order |
|---|---|
| Node.js 24 | uWS (45.7 k) ≫ node:http ≈ Fastify (35.7–35.9 k) > ultimate-express (33.3 k) ≈ Elysia (31.3 k) > h3 ≈ Hono ≈ NestJS + NodeAdapter ≈ NestJS + Fastify (27.4–29.7 k) > Express ≈ NestJS + Express (24.4–25.8 k) |
| Node.js 26 | uWS (46.5 k) ≫ node:http ≈ Fastify (37.2–37.8 k) > Elysia ≈ ultimate-express ≈ h3 (31.3–32.3 k) > NestJS + NodeAdapter ≈ Hono ≈ NestJS + Fastify (29.3–29.7 k) > Express ≈ NestJS + Express (26.5–27.7 k) |
| Bun | Bun.serve ≈ Elysia (49.9–51.3 k) > Hono (46.8 k) ≈ node:http ≈ Fastify (43.6–44.7 k) > h3 (39.3 k) > NestJS + NodeAdapter ≈ NestJS + Fastify (35.1–36.8 k) > Express ≈ NestJS + Express (32.2–33.6 k) |

### 8.2. Endpoint classes (1 repetition, req/s)

| Implementation | health N24 / N26 / Bun | orders-write N24 / N26 / Bun |
|---|---|---|
| node:http | 121,935 / 136,384 / 149,497 | 41,027 / 43,958 / 60,902 |
| Bun.serve | — / — / 207,069 | — / — / 71,979 |
| uWebSockets.js | 252,052 / 260,535 / — | 61,283 / 62,759 / — |
| ultimate-express | 144,810 / 114,386 / — | 34,646 / 37,430 / — |
| Express | 85,116 / 91,916 / 122,699 | 30,108 / 32,885 / 46,021 |
| Fastify | 123,395 / 135,786 / 147,011 | 40,904 / 44,764 / 58,131 |
| Hono | 98,708 / 107,858 / 174,424 | **21,685 / 22,423** / 61,483 |
| Elysia | 101,441 / 110,402 / 189,696 | 34,657 / 36,862 / 70,973 |
| h3 | 102,021 / 109,613 / 170,375 | **27,642 / 28,349 / 34,163** |
| NestJS + Express | 71,944 / 76,788 / 101,663 | 25,842 / 26,063 / 36,344 |
| NestJS + Fastify | 86,669 / 94,783 / 107,623 | 29,972 / 29,183 / 40,836 |
| NestJS + NodeAdapter | 92,079 / 94,193 / 120,854 | 29,555 / 30,356 / 44,493 |

auth-me, catalog and orders-read: see [analysis/tables.md](analysis/tables.md) (endpoint-class sections).

- **Measured.** On the lightest endpoint (health) the gap between frameworks is the largest: up to 3.5× on Node.js 24.
- **Measured.** On the heavy catalog endpoint (large JSON responses) all implementations converge: 34–55 k req/s.
- **Interpretation.** The more application work per request, the smaller the relative share of the HTTP layer.

### 8.3. Node.js 24 vs. Node.js 26 vs. Bun

| Implementation | req/s N26 / N24 | req/s Bun / N24 | CPU/request N26 / N24 | CPU/request Bun / N24 |
|---|---|---|---|---|
| node:http | ×1.05 | ×1.25 | ×0.96 | ×0.90 |
| uWebSockets.js | ×1.02 | — | ×0.98 | — |
| ultimate-express | ×0.95 | — | ×1.09 | — |
| Express | ×1.07 | ×1.30 | ×0.98 | ×0.86 |
| Fastify | ×1.04 | ×1.22 | ×0.99 | ×0.88 |
| Hono | ×1.04 | ×1.65 | ×1.01 | ×0.72 |
| Elysia | ×1.03 | ×1.59 | ×1.12 | ×0.81 |
| h3 | ×1.06 | ×1.32 | ×1.00 | ×0.80 |
| NestJS + Express | ×1.08 | ×1.32 | ×0.94 | ×0.85 |
| NestJS + Fastify | ×1.07 | ×1.28 | ×0.96 | ×0.86 |
| NestJS + NodeAdapter | ×1.06 | ×1.31 | ×0.96 | ×0.85 |

CPU per request was measured at 5,000 req/s.

- **Node.js 26 vs. Node.js 24.**
  - **Measured.** For 10 of 11 implementations throughput is ×1.02–1.08 higher; for half of them the difference is ≤ 5 % (within the threshold).
  - **Measured.** ultimate-express is the only regression: ×0.95 in mixed; −21 % on health (1 repetition).
  - **Measured.** Peak RSS on Node.js 26 is lower than on Node.js 24 for all 11 implementations, by 6–14 % (§ 8.9).
  - **Interpretation.** Node.js 26 brings a small, consistent gain — not a reason to migrate on performance grounds alone.
  - **Hypothesis (at the time).** The ultimate-express regression comes from an interaction of its native uWS layer with V8 or N-API changes in Node.js 26. *Outcome in the AMD study:* the regression reproduced and correlates with the frequency of mark-compact GC cycles; the young-generation hypothesis was not supported; the exact mechanism remains open ([AMD report § 8.3](../2026-12-02-amd-ryzen/REPORT.md#83-ultimate-express-slower-on-nodejs-26)).
- **Bun vs. Node.js 24.**
  - **Measured.** ×1.22–1.65 faster; 10–28 % less CPU per request.
  - **Measured.** The smallest gains are for Fastify (×1.22) and node:http (×1.25), which run on Bun's `node:http` compatibility layer.
  - **Measured.** The largest gains are for Hono (×1.65) and Elysia (×1.59), which use the native `Bun.serve` with Web Request/Response on Bun.
  - **Interpretation.** Bun's `node:http` compatibility layer is faster than Node.js's own, but Bun's main advantage is its native Web-standard path. On Node.js the same Web-standard code (Hono, h3, Elysia) pays for converting `IncomingMessage` into a `Request`.

### 8.4. Framework overhead relative to the runtime baseline

![Overhead vs. node:http](analysis/charts/docker-overhead-vs-node-http.svg)

| Implementation | Node.js 24: req/s / ΔCPU | Node.js 26: req/s / ΔCPU | Bun: req/s / ΔCPU | Bun: vs. Bun.serve |
|---|---|---|---|---|
| uWebSockets.js | +27 % / −7.9 µs | +23 % / −6.9 µs | — | — |
| Bun.serve | — | — | +15 % / −4.2 µs | 0 % |
| Fastify | 0 % / +1.1 µs | −2 % / +2.5 µs | −2 % / +0.2 µs | −15 % |
| Elysia | −13 % / +1.8 µs | −15 % / +9.4 µs | +12 % / −2.6 µs | −3 % |
| Hono | −21 % / +10.7 µs | −22 % / +12.8 µs | +5 % / −0.8 µs | −9 % |
| h3 | −17 % / +8.0 µs | −17 % / +9.8 µs | −12 % / +2.0 µs | −24 % |
| ultimate-express | −7 % / +9.2 µs | −16 % / +15.9 µs | — | — |
| Express | −28 % / +9.2 µs | −27 % / +10.0 µs | −25 % / +6.0 µs | −35 % |
| NestJS + NodeAdapter | −22 % / +10.7 µs | −21 % / +10.2 µs | −18 % / +7.0 µs | −28 % |
| NestJS + Fastify | −23 % / +11.3 µs | −23 % / +10.8 µs | −22 % / +7.8 µs | −32 % |
| NestJS + Express | −32 % / +16.4 µs | −30 % / +14.6 µs | −28 % / +11.4 µs | −37 % |

- Throughput is compared with node:http on the same runtime.
- ΔCPU is the difference in CPU µs per request at 5,000 req/s; node:http itself costs 42–47 µs.

**Interpretation:**
- Fastify is the only full-featured framework whose measured cost on Node.js matches the minimal hand-written node:http layer in throughput (within the threshold); its CPU per request at 5,000 req/s is 2–6 % higher on Node.js. This is not "zero overhead": the node:http baseline contains its own routing, serialisation and error handling.
- Express 5 costs about 9–10 µs per request: −30 % on light endpoints, less on heavy ones.
- On Bun the fairer baseline is Bun.serve; Elysia (−3 %, within the threshold) and Hono (−9 %) are closest to it.

### 8.5. NestJS: three HTTP adapters with identical application code

| | NestJS + Express | NestJS + Fastify | NestJS + NodeAdapter | NestJS cost vs. the bare HTTP layer |
|---|---|---|---|---|
| Node.js 24, req/s | 24,449 | 27,442 | **28,042** | −5 % / −23 % / −22 % |
| Node.js 26, req/s | 26,474 | 29,303 | **29,701** | −4 % / −21 % / −21 % |
| Bun, req/s | 32,247 | 35,057 | **36,782** | −4 % / −20 % / −18 % |
| CPU @5k N24 / N26 / Bun, µs | 63.1 / 59.5 / 53.5 | 58.1 / 55.7 / 49.8 | 57.4 / 55.1 / 49.1 | +4.6…+10.7 µs |
| p99 @5k N24 / N26 / Bun, ms | 0.73 / 0.64 / 0.57 | 0.66 / 0.68 / 0.58 | 0.74 / 0.66 / 0.55 | — |
| Cold start to first 200, Docker N24 / Bun, ms | 247 / 193 | 260 / 211 | 244 / 184 | — |
| Installed packages / prod node_modules | 96 / 15.3 MiB | 150 / 24.1 MiB | 112 / 16.7 MiB | — |

- **Measured.** NodeAdapter has the highest medians on every runtime, but on Node.js it differs from the Fastify adapter by only 1–2 % (within the threshold); on Bun it leads by 5 % (at the threshold).
- **Measured.** The Express adapter is 8–13 % slower than both and costs 4–6 µs more CPU per request.
- **Measured.** The NestJS cost on top of Express is only −4…−5 %, on top of Fastify and node:http −18…−23 %. In absolute CPU the NestJS layer costs +5…+11 µs with any adapter. *Follow-up:* on the AMD platform the NestJS cost on top of Express was −18 %, so "almost free on top of Express" is platform-specific ([comparison § 5](../comparison-m4max-vs-amd-ryzen/REPORT.md#5-nestjs-three-http-adapters)).
- **Interpretation.** The NestJS layer (request-scoped DI context, guards, pipes, interceptors, exception filter) costs roughly a constant number of microseconds; on top of slow Express it is barely visible, on top of fast Fastify and node:http it is. The Fastify adapter gives NestJS no advantage over NodeAdapter here, because routing and validation are done by NestJS rather than Fastify.

### 8.6. Latency at an equal load (5,000 req/s) and near saturation (70 %)

![p99 at 5k](analysis/charts/docker-p99-5k.svg)

**p99, ms:**

| Implementation | @5k: N24 / N26 / Bun | @70 %: N24 / N26 / Bun |
|---|---|---|
| node:http | 0.63 / 0.66 / 0.51 | 1.24 / 1.32 / 1.52 |
| Bun.serve | — / — / **0.47** | — / — / 1.60 |
| uWebSockets.js | 0.63 / 0.65 / — | 1.36 / 1.46 / — |
| ultimate-express | 0.88 / 0.85 / — | **2.58 / 2.42** / — |
| Express | 0.62 / 0.63 / 0.53 | 1.05 / 1.11 / 1.30 |
| Fastify | 0.61 / 0.63 / 0.52 | 1.36 / 1.36 / 1.62 |
| Hono | 0.71 / 0.72 / 0.48 | **3.06 / 4.03** / 1.93 |
| Elysia | 0.67 / 0.67 / 0.48 | 1.53 / 1.81 / 1.75 |
| h3 | 0.69 / 0.69 / 0.52 | 2.05 / 1.60 / 1.53 |
| NestJS + Express | 0.73 / 0.64 / 0.57 | 1.62 / 1.38 / 1.78 |
| NestJS + Fastify | 0.66 / 0.68 / 0.58 | 1.48 / 1.76 / 1.81 |
| NestJS + NodeAdapter | 0.74 / 0.66 / 0.55 | 1.69 / 1.68 / 1.70 |

- Open-model latency from the intended send time.
- Full tables with p50, p90, p99.9, CPU and CV: [analysis/tables.md](analysis/tables.md). p99 at 70 %: [analysis/charts/docker-p99-70pct.svg](analysis/charts/docker-p99-70pct.svg).

**At 5,000 req/s (equal load):**
- **Measured.** p50 0.05–0.08 ms for all; p99 0.47–0.88 ms. Bun configurations have a systematically lower p99 (0.47–0.58 vs. 0.61–0.88 ms on Node.js).
- **Interpretation.** Absolute differences are ≤ 0.4 ms — negligible for most services compared with network and database latency.

**At 70 % of the own maximum:**
- The absolute rates differ, from 17,057 (NestJS + Express@Node.js 24) to 35,944 req/s (Bun.serve); the comparison is at equal *relative* load.
- **Measured.** p99 1.05–4.03 ms.
  - Hono on Node.js stands out: 3.1–4.0 ms, about twice its neighbours.
  - ultimate-express: 2.4–2.6 ms at 0.90–1.00 cores.
- **Measured.** p99.9 of NestJS + Express and NestJS + NodeAdapter on Node.js 24: 16.2 and 12.0 ms; on Node.js 26: 4.2–4.8 ms.
- **Measured.** Express has the lowest p99 at 70 %, but it uses only 0.77–0.80 cores there vs. 0.81–1.00 for the others.
- **Interpretation.** "70 % of the closed-model maximum" means different actual CPU utilisation for different frameworks: the open model does not batch requests the way the closed model does. p99 at 70 % is an indicator of behaviour near saturation, not a precise ranking.
- **Hypothesis (at the time).** The NestJS tails on Node.js 24 are major GC pauses reduced in Node.js 26. *Outcome in the AMD study:* the Node.js 26 improvement did not reproduce, and GC pauses (≤ 6.8 ms) were not supported as the main explanation of the observed tails ([AMD report § 8.4](../2026-12-02-amd-ryzen/REPORT.md#84-nestjs-tails-on-nodejs-24)).

### 8.7. CPU efficiency

![CPU per request at 5k](analysis/charts/docker-cpu-per-request-5k.svg)

Server CPU µs per request at 5,000 req/s:

| Range | Configurations |
|---|---|
| 37.8–42.3 | Bun.serve 37.8; uWS N26 38.0 / N24 38.9; Elysia@Bun 39.4; Hono@Bun 41.2; node:http@Bun 42.0; Fastify@Bun 42.3 |
| 44–49 | h3@Bun 44.0; node:http N26 44.9 / N24 46.7; Fastify N26 47.4 / N24 47.9; Express@Bun 48.0; Elysia N24 48.5; NestJS + NodeAdapter@Bun 49.1 |
| 49–58 | NestJS + Fastify@Bun 49.8; NestJS + Express@Bun 53.5; Elysia N26 54.3; h3 N24/N26 54.7–54.8; Express N24/N26 54.8–55.9; NestJS + NodeAdapter N26 55.1; ultimate-express N24 55.9; NestJS + Fastify N26 55.7; Hono N24 57.4 / N26 57.7; NestJS + NodeAdapter N24 57.4 |
| 58–63 | NestJS + Fastify N24 58.1; NestJS + Express N26 59.5; ultimate-express N26 60.7; NestJS + Express N24 63.1 |

- **Measured.** The most expensive configuration needs ×1.67 the CPU per request of the cheapest one.
- **Measured.** At 70 % load the CPU per request is lower (23–48 µs) because the fixed event-loop costs are amortised; the order is the same.
- **Interpretation.** At equal traffic, moving from Node.js 24 to Bun lowers CPU by 10–28 %; replacing Express with Fastify lowers it by 12–14 %, NestJS + Express with NestJS + NodeAdapter by 7–9 %. For infrastructure cost, the runtime choice matters more than the choice between mid-range frameworks.

### 8.8. Cost of error paths

At 5,000 req/s the p50 of a request ≈ its service time:
- the p50 of errors (400/401/403/404) is ×1.12–1.39 that of successful requests;
- 400 (invalid order, full Zod validation of the body) is the most expensive path: 62–100 µs.

- **Measured.** Errors are most expensive for Elysia on Node.js (×1.36–1.39) and h3 on every runtime (×1.32–1.35); Elysia on Bun ×1.15.
- **Hypothesis.** The error paths go through exceptions with stack capture and through the adapter layers (`@elysiajs/node`, `srvx`). Test: a profile of a scenario with only 401/404 responses.
- **Interpretation.** For APIs with a large share of rejected requests (scanners, unauthenticated clients) this multiplier matters; in absolute terms it is +5…+20 µs per error.

### 8.9. Memory and cold start

![Peak RSS](analysis/charts/docker-rss-peak.svg)
![Cold start](analysis/charts/docker-cold-start.svg)

| | Node.js 24 | Node.js 26 | Bun |
|---|---|---|---|
| Idle RSS, MiB | 79–119 | 80–116 | 54–88 |
| Peak RSS under load, MiB | 119–185 | 104–168 | 86–171 |
| RSS 3 s after the load | ≈ peak (−1…−3 %) | close to peak (−2…−6 %) | well below peak (Bun.serve 89 → 69, Hono 104 → 76) |
| Container cold start to first 200, ms | 121–260 | 117–252 | 98–211 |
| of which in-process until `listen`, ms | 55–195 | 52–185 | 36–144 |

- **Measured:**
  - NestJS adds about +18–24 MiB of idle RSS and +51…+105 ms of start time relative to Express on the same runtime;
  - the fastest starts are Bun.serve, node:http@Bun and Hono@Bun (98–101 ms);
  - the slowest is NestJS + Fastify@Node.js 24 (260 ms).
- **Measured.** Peak RSS on Node.js 26 is lower than on Node.js 24 for all 11 implementations, by 6–14 %.
- **Interpretation.** Bun (JavaScriptCore + mimalloc) returns memory faster after the load; V8 keeps the grown heap.
- **Limitation.** The 1 GiB container limit changes V8's heap sizing, so peak RSS natively is markedly higher (§ 9).

---

## 9. Native macOS (secondary "developer workstation" environment)

![Native mixed throughput](analysis/charts/native-mixed-throughput.svg)

| Implementation | Node.js 24 | Bun | Node.js 24 vs. node:http | Bun vs. node:http / vs. Bun.serve |
|---|---|---|---|---|
| node:http | 25,807 | 30,311 | 0 % | 0 % / −8 % |
| Bun.serve | — | **32,990** | — | +9 % / 0 % |
| Express | 22,254 | 27,279 | −14 % | −10 % / −17 % |
| Fastify | **26,054** | 30,007 | +1 % | −1 % / −9 % |
| Hono | 22,327 | 30,732 | −13 % | +1 % / −7 % |
| NestJS + Express | 20,262 | 24,619 | −21 % | −19 % / −25 % |
| NestJS + Fastify | 22,451 | 25,870 | −13 % | −15 % / −22 % |
| NestJS + NodeAdapter | 22,633 | 26,841 | −12 % | −11 % / −19 % |

Mixed, closed model, req/s; CV 0.2–0.6 %.

- **Measured.** The order is broadly the same as in Docker, but the differences are compressed:
  - Express vs. node:http: −14 % on Node.js 24 (−28 % in Docker);
  - NestJS + Express: −21 % (−32 % in Docker);
  - NestJS + Express@Bun vs. node:http: −19 % (−28 % in Docker).
- **Measured.** At 5,000 req/s p99 is 0.48–0.71 ms, almost the same as in Docker; CPU per request −2 % to +13 % relative to Docker.
  - CPU is measured differently (`ps` vs. `/proc`), so absolute values are not comparable.
- **Measured.** Native peak RSS is higher than in Docker: node:http@Node.js 24 206 vs. 139 MiB; Hono@Node.js 24 277 vs. 167 MiB.
- **Interpretation.** Without a memory limit V8 chooses a larger heap — a property of the environment, not a leak.
- **Measured.** Cold start to first 200: 43–220 ms; 40–60 ms faster without a container.
- **Measured.** Native orders-write (1 repetition) confirms the Hono@Node.js anomaly in a weaker form: Hono@Node.js 24 19,574 req/s vs. 29,413 for node:http (−33 %); Hono@Bun 35,588 vs. 35,877 (−1 %). Details: [native/summary.md](native/summary.md).

## 10. Docker and native on the same machine

| Configuration | Docker req/s | Native req/s | Native / Docker |
|---|---|---|---|
| Bun.serve @ Bun | 51,348 | 32,990 | ×0.64 |
| Hono @ Bun | 46,782 | 30,732 | ×0.66 |
| node:http @ Bun | 44,663 | 30,311 | ×0.68 |
| Fastify @ Bun | 43,584 | 30,007 | ×0.69 |
| node:http @ Node.js 24 | 35,866 | 25,807 | ×0.72 |
| Fastify @ Node.js 24 | 35,713 | 26,054 | ×0.73 |
| NestJS + NodeAdapter @ Bun | 36,782 | 26,841 | ×0.73 |
| NestJS + Express @ Node.js 24 | 24,449 | 20,262 | ×0.83 |
| Express @ Node.js 24 | 25,760 | 22,254 | ×0.86 |

- **Measured.** Native is slower than Docker for all 15 pairs; the faster the server, the larger the loss: ×0.64 for Bun.serve, ×0.86 for Express.
- **Interpretation.**
  - A model of "a fixed per-request cost of the network path + the cost of the framework" explains both patterns: the general loss and the compression of the differences.
  - In Docker Desktop the network path goes through the Linux kernel inside the VM, which is cheaper than the macOS loopback path in this setup.
  - Native macOS is a valid environment for "how it feels locally", not for ranking runtimes and frameworks. On Linux the sign is reversed: native is 6–15 % faster than Docker ([comparison § 9](../comparison-m4max-vs-amd-ryzen/REPORT.md#9-docker-vs-native)).

## 11. Complexity and dependencies

| Implementation | HTTP-layer LOC | Direct dependencies | Installed packages | prod node_modules, MiB | App layer in the image, MiB |
|---|---|---|---|---|---|
| node:http | 224 | 0 | 1 | 5.9 | 8.8 |
| Bun.serve | 163 | 0 | 1 | 5.9 | 8.8 |
| uWebSockets.js | 281 | 1 | 2 | 96.1 | 130.9 |
| ultimate-express | 158 | 1 | 63 | 101.2 | 139.8 |
| Express | 171 | 1 | 66 | 8.1 | 14.1 |
| Fastify | 223 | 1 | 49 | 14.1 | 25.5 |
| Hono | 192 | 2 | 3 | 7.3 | 13.1 |
| Elysia | 211 | 3 | 21 | 10.0 | 18.9 |
| h3 | 206 | 1 | 5 | 7.0 | 10.6 |
| NestJS + Express | 23 + 384 shared | 5 | 96 | 15.3 | 33.5 |
| NestJS + Fastify | 38 + 384 shared | 5 | 150 | 24.1 | 51.5 |
| NestJS + NodeAdapter | 21 + 384 shared | 5 | 112 | 16.7 | 36.6 |

- "Installed packages" includes `@nbb/shared` and zod.
- `tsc` build time is 61–129 ms for all; not materially different.

- **Measured.**
  - The smallest dependency trees: Hono (3 packages) and h3 (5).
  - The largest: NestJS (96–150).
  - uWebSockets.js and ultimate-express pull in ≈ 96 MiB of prebuilt uWS binaries for all platforms from a GitHub tag rather than npm; this required relaxing `blockExoticSubdeps` in pnpm.
- **Expert assessment** (not measured):
  - the size of the HTTP layer is comparable for all frameworks (160–280 lines);
  - the main difference in complexity is NestJS: modules, DI, decorators and a 384-line shared application layer. This pays off in large teams and code bases, not in small services;
  - uWebSockets.js and Bun.serve require hand-written code for what frameworks provide (body parsing with limits, error handling — in uWS an uncaught exception terminates the process).

---

## 12. Unexpected results

The last column records what the follow-up study on AMD found ([AMD report § 8](../2026-12-02-amd-ryzen/REPORT.md#8-anomalies-and-diagnostics)).

| # | Observation (measured) | Hypothesis | Proposed test | Outcome in the AMD study |
|---|---|---|---|---|
| 1 | Hono on Node.js: orders-write 21.7–22.4 k req/s, −47…−49 % vs. node:http; on Bun 61.5 k, on par. Confirmed natively (−33 % on Node.js 24, −1 % on Bun). p99 at 70 % 3–4 ms | Reading the request body in `@hono/node-server` 2.1.11: `IncomingMessage` → Web `ReadableStream` → `Request.json()` | `--cpu-prof` on orders-write; a micro-benchmark of reading a 1–2 KiB body | Reproduced; profile consistent with the hypothesis (`undici` Request/Response 12 % and Web Streams ≈ 5 % of busy CPU); causation not proven |
| 2 | h3 2.0.8: orders-write −33…−36 % on Node.js and −44 % on Bun vs. node:http; errors ×1.32–1.35 of successes | The `readValidatedBody` / error path of h3 v2 (`srvx`), independent of the runtime | Profile of orders-write; a variant with manual `req.text()` + `JSON.parse` | Reproduced on all runtimes; profiles consistent with Web Streams body reading; causation not proven |
| 3 | ultimate-express slower on Node.js 26 (mixed ×0.95, health −21 %); at 70 % p99 2.4–2.6 ms and the highest CPU utilisation (1.00 core) | Interaction of native uWS with V8 / N-API of Node.js 26; an expensive Express-compatibility path without batching | Profiles of health and mixed on Node.js 24 and 26; 5 repetitions of health | Reproduced; correlates with 8× more mark-compact GC cycles; the young-generation hypothesis was not supported; mechanism open |
| 4 | NestJS tails on Node.js 24 at 70 %: p99.9 12–16 ms (4–5 ms on Node.js 26), CV of p99 up to 25 % | Major GC in V8 (Node.js 24) | `--trace-gc`, comparing pauses on Node.js 24 and 26 | Node.js 26 improvement not reproduced; GC pauses ≤ 6.8 ms — not supported as the main explanation |
| 5 | node:http on Bun (compatibility layer) is 25 % faster than node:http on Node.js 24 | Bun implements `node:http` on top of its native server | — (consistent with Bun's documentation) | Reproduced (×1.21) |
| 6 | Elysia on Node.js (via `@elysiajs/node`) is faster than Hono and h3 on Node.js (−13 % vs. −17…−21 % vs. node:http) | Elysia's ahead-of-time handler compilation compensates for the adapter | Profile | Reproduced (−20 % vs. −24…−27 %) |
| 7 | Natively the Express ↔ node:http gap is half of that in Docker | The fixed cost of the macOS loopback path | Repeat on Linux | On Linux native vs. Docker differ by 6–15 %, and the framework gaps are similar in both |
| 8 | Peak RSS on Node.js 26 lower than on Node.js 24 for all 11 implementations | Changed V8 heap heuristics | `--trace-gc` / `process.memoryUsage()` over time | Reproduced 11/11; Node.js 26 starts with a smaller young generation and runs ≈ 2× more scavenges; not tested by intervention |

## 13. Preliminary recommendations (single platform)

These recommendations were based on one environment only (Docker Desktop on Apple M4 Max, one process, a CPU-bound in-memory API). The final, cross-platform recommendations are in the [comparison report § 12](../comparison-m4max-vs-amd-ryzen/REPORT.md#12-practical-recommendations). Non-functional factors (maturity, ecosystem, hiring, support) were assessed by expert judgement and not measured.

| Application type | Recommendation | Basis in the measurements | Caveats |
|---|---|---|---|
| Typical REST/JSON service on Node.js | **Fastify** | ≈ node:http in throughput on every runtime (CPU per request +0.5…+5.7 %); 49 packages | Express 5 is acceptable far from saturation: at 5k req/s its p99 is within 0.02 ms of Fastify's on this machine; the difference is CPU (+9 µs/request, −27 % capacity) |
| Large modular code base, several teams (DI, modules, guards) | **NestJS + NodeAdapter** or **NestJS + Fastify** (within the threshold on Node.js) | The Express adapter is 8–13 % slower; NodeAdapter has fewer dependencies (112 vs. 150) | platform-node is a new adapter in NestJS 12; compatibility with the Express/Fastify middleware ecosystem was not tested; NestJS costs −18…−23 % and ≈ 240 ms of start time |
| Bun service with Web-standard APIs | **Elysia** or **Hono** | −3 % and −9 % vs. Bun.serve; the best CPU per request among frameworks | Hono is portable (Node.js, Bun, edge) but on Node.js it is −21 % and has the write anomaly (§ 12.1); Elysia targets Bun |
| Code that must run equally well on Node.js and Bun | **Fastify** (or Hono only if Bun or edge is the main target) | Fastify is stable on all three runtimes (−0.4 to −2.4 % throughput vs. node:http) | — |
| Maximum throughput of a hot path, proxy, gateway | **uWebSockets.js** (Node.js) or **Bun.serve** (Bun) | +23–27 % / +15 % vs. node:http; the lowest CPU | Non-standard API, manual error handling, a 96 MiB native binary from GitHub; Bun.serve ties you to Bun |
| Speeding up an existing Express app without a rewrite | **Not recommended without testing:** ultimate-express | +29 % capacity on Node.js 24, +15 % on Node.js 26 | Smaller gain on Node.js 26; worse tails and CPU at 70 % load than Express; API compatibility needs separate testing; running Express on Bun gives +30 % without code changes (if compatible) |
| Serverless, scale-to-zero, frequent cold starts | **Bun + Bun.serve, Hono or h3** | 98–111 ms to the first 200 in a container; RSS 54–56 MiB | NestJS 184–260 ms |
| Tight memory limits | **Bun** with a light framework | Idle 54–70 MiB vs. 79–100 MiB on Node.js; memory returned quickly | — |
| Choosing the runtime for a new project | Bun gives +22…65 % capacity and −10…28 % CPU in this test | — | Bun's compatibility, stability and observability were not assessed. Node.js 26 is not a performance reason to migrate (+2…8 %, around the threshold), nor a regression |

**Overall (interpretation).** On this hardware the framework matters when a service runs close to CPU saturation or when CPU cost matters. At a moderate 5,000 req/s the p99 of every configuration on this machine lies within 0.48–0.88 ms; on the AMD guest the same load gave 1.08–2.60 ms, so this sub-millisecond spread is specific to the M4 Max.

## 14. Recommendations that were made for the AMD Ryzen 7 H 255 run

Kept for the record; what was actually implemented and run is documented in [docs/amd-study-plan.md](../../docs/amd-study-plan.md) and the [AMD report](../2026-12-02-amd-ryzen/REPORT.md).

1. **Orchestrator.** At that time `run-study.ts` was macOS-specific (`caffeinate`, `pmset`, fixed `full-*.json` plan paths). *Implemented:* profile-driven stages, a systemd launcher, Linux monitoring; plans in [bench/plans/amd/](../../bench/plans/amd/).
2. **Topology.** Check `lscpu -e=CPU,CORE`; put the server on two physical cores with idle SMT siblings and the generator on four other cores. *As run:* the KVM guest exposes 14 vCPUs without SMT; host-level vCPU pinning could not be applied.
3. **Generator headroom.** On the M4 Max the generator ELU reached 0.81 on uWS health. Run a calibration first. *As run:* closed-model ELU ≤ 0.68.
4. **Frequency stability.** Record governor and boost; changing them is a host setting that requires the owner's consent; monitor temperature and frequency. *As run:* host settings unchanged and not observable from the guest.
5. **Native on Linux as a full environment** (21 configurations). *Implemented.*
6. **Repetitions.** 5 mixed repetitions instead of 3; a second session on another day if possible. *As run:* 4 in Docker, 3 natively (time budget); no second session.
7. **Environment reproducibility.** Same `pnpm-lock.yaml` and image tags; pin base images by digest; Node.js 26 in Docker only. *Implemented* (`docker/base-images.json`, image lock).
8. **Targeted checks of the § 12 anomalies** (CPU profiles, `--trace-gc`) as a separate short plan. *Implemented* (27 diagnostic experiments).
9. **Cross-machine comparison** by ranks and ratios only, never absolute req/s. *Followed.*

## 15. Infrastructure changes during this stage

- **Added:**
  - the orchestrator [bench/src/study/run-study.ts](../../bench/src/study/run-study.ts) — stages, state file, resume, `caffeinate -w`, monitoring, rule-based supplementary repetitions;
  - the analyser [bench/src/report/analyze.ts](../../bench/src/report/analyze.ts) — tables, `analysis.json`, SVG charts;
  - in the harness: a progress file, SIGINT/SIGTERM handling that removes only the benchmark's own containers and processes, a load-generator watchdog, a free-port check, per-configuration fault isolation.
- **Fixed after the run:**
  - **Problem.** The supplementary run wrote to the same `docker/progress.json` and overwrote the record of the main Docker series.
  - **Fix.** One progress file per plan (`progress-<plan>.json`); atomic `study-state.json` writes (`rename`).
  - The existing (local, unpublished) progress files were renamed accordingly; the `harness.docker` record in `study-state.json` was reconstructed from `logs/docker.log` (384 repetition lines) and `docker/runs`, and marked as reconstructed.
  - **Effect on the measurements:** none.
- **Preparation for publication (after the study):**
  - `logs/report.log` (it only lists the generated summaries and contained the absolute local repository path), `logs/static.log` (it repeats `docker/static/*.json`) and the harness progress files (their records are kept in `study-state.json`) are not published; no measured result file was changed;
  - the analyser prints relative paths;
  - the harness records only the number of unrelated running containers (`otherRunningContainerCount`), not their names or images; in this study's files the field `otherRunningContainers` is empty (`[]`);
  - generated tables and charts were regenerated in English from the unchanged raw data.

## 16. Links

- **Tables:** [analysis/tables.md](analysis/tables.md); machine-readable: [analysis/analysis.json](analysis/analysis.json).
- **Charts:** [analysis/charts/](analysis/charts/) — mixed throughput, overhead vs. node:http, CPU @5k, p99 @5k and @70 %, peak RSS, cold start, native throughput.
- **Harness summaries:** [docker/summary.md](docker/summary.md), [native/summary.md](native/summary.md), [ready-check/](ready-check/).
- **Raw data:** [docker/runs/](docker/runs/), [native/runs/](native/runs/); contract `*/contract/`; equivalence `*/equivalence/`; cold starts `*/coldstart/`; static metrics [docker/static/](docker/static/).
- **Course of the study:** [study-state.json](study-state.json), [logs/orchestrator.log](logs/orchestrator.log), [monitor.ndjson](monitor.ndjson).
- **Method and contract:** [docs/methodology.md](../../docs/methodology.md), [docs/api-contract.md](../../docs/api-contract.md), [docs/backends.md](../../docs/backends.md), [docs/running-the-study.md](../../docs/running-the-study.md), [docs/reproducibility.md](../../docs/reproducibility.md).
