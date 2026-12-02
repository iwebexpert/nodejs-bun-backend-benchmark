# Node.js and Bun HTTP frameworks on AMD Ryzen 7 H 255 (KVM guest), 1–2 Dec 2026

Study ID: `2026-12-02-amd-ryzen`. Every table is generated from the raw records in this directory:
- [analysis/tables.md](analysis/tables.md) — standard analysis (`bench/src/report/analyze.ts`);
- [analysis/extras.md](analysis/extras.md) — integrity, steal, load generator, drift sentinels, load curves, native vs. Docker, diagnostics (`bench/src/report/compare.ts --extras`);
- [docker/summary.md](docker/summary.md), [native/summary.md](native/summary.md) — harness summaries;
- [diag/summary.md](diag/summary.md) — diagnostic experiments.

The comparison with the Apple M4 Max study is in [../comparison-m4max-vs-amd-ryzen/REPORT.md](../comparison-m4max-vs-amd-ryzen/REPORT.md).

**This is not bare-metal Linux.** All measurements ran inside a KVM guest on Proxmox VE (14 vCPUs, no host-level vCPU pinning). Absolute numbers describe this virtual machine, not the Ryzen 7 H 255 as such.

**How to read this report.** Statements are labelled **Measured**, **Interpretation** (consistent with the data, not proven) or **Hypothesis** (needs a test). The interpretation rules and platform limitations are in [docs/amd-study-plan.md](../../docs/amd-study-plan.md):
- low steal does not exclude SMT contention on the host;
- the Docker vs. native difference is not only the cost of containerisation;
- equal throughput does not mean zero overhead;
- a profile does not prove causation;
- differences below 5 % are a practical interpretation threshold, not a formal equivalence test.

---

## 0. Summary

1. **Measured. Completeness.** All 53 configurations (32 Docker + 21 native) were measured.
   - 514 main runs (including 4 supplementary repetitions) plus 40 auxiliary runs (ready-check, calibration, drift sentinels, load curves) — 554 load-harness runs; 239.8 million requests in the measurement windows of the main series (256.7 million including the auxiliary runs); 0 errors.
   - Contract tests 74/74 and response equivalence 4,038/4,038 for every configuration on a fresh process.
   - No run was discarded for steal: the maximum steal on the benchmark vCPUs was 0.33 %.
   - Session drift measured by the sentinels: ≤ 3 %.
   - The load generator did not limit the closed-model measurements: event-loop utilisation (ELU) ≤ 0.68.
2. **Measured.** The absolute throughput of this KVM guest is about half of the Apple M4 Max (median ×0.45); CPU per request is ×1.87.
3. **Measured.** The order of the frameworks is close to the Mac: Spearman ρ = 0.96 over 32 Docker configurations. On this platform, however:
   - uWebSockets.js leads (+50 % vs. node:http; +27 % on the Mac);
   - JavaScript-heavy layers lose relatively more (see the comparison report).
4. **Measured. Runtimes.**
   - Bun is ×1.17–1.76 faster than Node.js 24; the largest gains are for Hono and Elysia (×1.76).
   - Node.js 26 / Node.js 24: ×1.01–1.11; the exception is ultimate-express (×0.96).
5. **Measured. Most Mac anomalies reproduced:**
   - Hono on Node.js is slow on POST /orders: 0.45 of node:http (0.98 on Bun);
   - h3 is slow on writes on every runtime: 0.54–0.59;
   - ultimate-express regresses on Node.js 26;
   - peak RSS on Node.js 26 is lower than on Node.js 24 for 11 of 11 implementations;
   - errors are most expensive for h3 and for Elysia on Node.js.

   **Not reproduced:** the lower NestJS p99.9 tails on Node.js 26 at 70 % load.
6. **Diagnostics (separate from the comparison tables).**
   - **ultimate-express.** The regression correlates with the GC regime: 8× more mark-compact cycles on Node.js 26 (335 vs. 41 in 15 s). Node.js 24 is bimodal, and its slow mode matches Node.js 26. An intervention did not support the simple "smaller young generation" hypothesis; the exact mechanism remains open.
   - **Hono and h3 on Node.js.** On writes, 12 % and 6 % of busy CPU are spent in Node.js's internal Web Request/Response implementation (`undici`), plus ≈ 5–6 % in Web Streams — consistent with, not proof of, the hypothesis about Web-standard request handling on Node.js.
   - **NestJS tails.** The hypothesis that GC pauses are the main explanation of the observed tails did not receive sufficient support: the longest pause was ≤ 6.8 ms.
7. **Measured. Native Linux vs. Docker on the same vCPUs:** native is ×1.06–1.15 faster (mixed) and ×1.09–1.53 (health). Native Node.js without a memory limit uses 1.5–2.3× more RSS.

## 1. Course of the study

| Stage | Duration, min | Result |
|---|---|---|
| preflight (fail-closed: 3 consecutive probes) | 2 | load 0.04, steal 0.01 %, MemAvailable 30.5 GiB, 0 foreign containers |
| build, images (33 images built once and locked) | 0 + 2.4 | IDs verified before every harness stage (9 checks, 0 mismatches) |
| ready-check (required gate) | 4.1 | 7/7 |
| calibration | 4.3 | generator ELU ≤ 0.68 (closed model) |
| sentinel start / mid / end | 2.3 × 3 | drift ≤ 3 % |
| **docker**, 32 configurations | **351.3** | 384 runs + 4 supplementary |
| **native**, 21 configurations | **121.6** | 126 runs |
| supplement | 4.7 | +2 repetitions for `elysia@bun-docker` (drift −5.0 %) and `ultimate-express@node24-docker` (CV 6.3 %) |
| load-curves | 10.6 | 12 runs |
| diagnostics | 16.9 | 27 experiments, all completed |
| static, report | 0.4 | ok |

- Start 21:35:57 UTC on 1 Dec, end 06:20:57 UTC on 2 Dec — **8 h 45 min** (00:36–09:21 Moscow time). Budget 10.5 h.
- Afterwards a diagnostic intervention was run (§ 8.3): 5 short runs, stored separately in [diag-intervention/](diag-intervention/).
- **Technical incident.** The first attempt of the supplementary stage exited with code 1 because port 39080 was briefly still in use; the automatic retry 10 s later succeeded. No data were affected.

**Deviations from the approved plan.** Made before the start so that the analysis could be finished the same morning (recorded in [host-notes.txt](host-notes.txt)):
- Docker mixed × 4 instead of × 5;
- open model at 5,000 req/s × 1 instead of × 2 (Docker and native) — fixed-rate results are single repetitions;
- load curves: 4 configurations × 3 levels instead of 6 × 4.

All 53 configurations and all scenario types were kept.

## 2. Environment

| | |
|---|---|
| Host | GMKtec mini PC, AMD Ryzen 7 H 255 (Zen 4, 8 cores / 16 threads, AVX-512), Proxmox VE 9.2 |
| Guest | KVM, CPU type `host`, 14 vCPUs (no SMT visible), 32 GiB, ballooning and KSM off; Ubuntu 24.04.5, kernel 6.8.0-151, clocksource kvm-clock, THP madvise |
| Guest mitigations | among others SRSO "Safe RET" and Enhanced IBRS (full list in `environment.json`) |
| Runtimes | Node.js 24.22.3 (native and Docker), Node.js 26.13.1 (Docker only), Bun 1.4.5+a7733435c (native and Docker — the same build) |
| Docker | Engine 29.10.1, containerd image store; base images pinned by digest ([docker/base-images.json](../../docker/base-images.json)); 33 images locked in [images/images.lock.json](images/images.lock.json) |
| vCPU layout | server 2–3 (Docker cpuset and native taskset), load generator 6–11 (4 workers), the rest (0, 1, 4, 5, 12, 13) for the OS, dockerd and the harness |
| Source | commit `Prepare AMD study: Linux orchestrator, image lock, interference control` plus the plan adjustment (4 JSON files). The commit SHA was **not** recorded in `environment.json` because git under the systemd unit could not read its `safe.directory` setting (fixed for future runs); see [docs/reproducibility.md](../../docs/reproducibility.md) |

**Limitations:**
- **No host-level vCPU pinning.** The Proxmox host was not reachable from the workstation; the guest's vCPU threads floated over the 16 host threads and could share an SMT core. Steal does not reveal that kind of contention.
- **Host boost, governor, EPP, SMT and mitigations** were left unchanged and were not observable; host temperature and frequency were not monitored.
- **Other guests** were stopped by the operator for the night; the near-zero steal is consistent with that.

## 3. Completeness and integrity

| Directory | Runs | Requests in windows | Errors | Discarded | Contract | Equivalence | Cold-start samples |
|---|---|---|---|---|---|---|---|
| docker | 388 | 172,463,376 | 0 | 0 | 32/32 | 32/32 | 160 |
| native | 126 | 67,286,973 | 0 | 0 | 21/21 | 21/21 | 105 |
| ready-check, calibration, sentinel, curves | 40 | 16,999,141 | 0 | 0 | 7/7 | 7/7 | — |

- Groups (configuration × scenario): Docker 256, native 84.
- **Invalid groups: 0.** One remark — in-run drift −5.0 % for Elysia@Bun in Docker; resolved by the supplementary repetitions (final CV 0.7 %).
- Diagnostic experiments (27, of which 26 load-driven) and intervention runs (5) are not part of these counts. Unified definitions for both studies: [results/STATISTICS.md](../STATISTICS.md).

## 4. Validity

- **Steal.**
  - **Measured.** Per run: median 0.02 %, p95 0.08–0.10 %, maximum 0.33 %; runs with steal > 1 %: 0.
  - **Measured.** Housekeeping vCPUs were busy 0.06–0.77 % on average, 1 % at most.
  - **Interpretation.** Interference from the hypervisor and background activity in the guest was negligible. SMT contention on the host is not excluded by this.
- **Load generator.**
  - **Measured.** Maximum ELU in the closed model: 0.68 (uWS native, health, 125–126 k req/s); 0.21 in mixed. ELU is a saturation indicator for the closed model only: in the open model the dispatcher spins by design (ELU = 1.0), and there the dispatch lag is the relevant metric (p99 ≤ 0.2 ms).
  - **Measured.** In every closed-model run the server was loaded at 0.98–1.05 cores.
  - **Interpretation.** All closed-model results are bounded by the server, not by the generator.
- **Session drift.**
  - **Measured.** node:http@Node.js 24: 16,778 → 16,644 → 16,369 req/s (−2 % by the end of the night); Bun.serve: 24,725 → 23,960 → 24,677 (−3 % in the middle, 0 % at the end).
  - **Interpretation.** Drift over the night ≤ 3 %, comparable to the run-to-run noise.
- **Repeatability.**
  - **Measured.** Between-repetition CV of mixed in Docker (4 repetitions): median 0.87 %, maximum 5.6 % (ultimate-express@Node.js 24 — the same configuration as on the Mac). Natively (3 repetitions): median 1.3 %, maximum 2.5 %.
  - **Measured.** CV of p99 at 70 % load: median 13 %, maximum 65 %.
- **Warm-up.** No configuration differed by more than 3 % between the end of the 30 s warm-up and the measurement window.
- **Interpretation rules used below:** differences < 5 % within the study are not treated as distinguishable; tails (p99.9) at 70 % are compared only for differences ≥ 1.5×; fixed-rate (5,000 req/s) results are single repetitions.

## 5. Docker (main series)

### 5.1. Throughput and framework overhead (mixed, closed model)

| Implementation | Node.js 24 | Node.js 26 | Bun | Δ vs. node:http, N24 / N26 / Bun | Bun vs. Bun.serve |
|---|---|---|---|---|---|
| node:http | 16,785 | 18,277 | 20,390 | — | −18 % |
| Bun.serve | — | — | 24,935 | — / — / +22 % | 0 |
| uWebSockets.js | **25,159** | **25,333** | — | +50 % / +39 % / — | — |
| ultimate-express | 14,963 | 14,379 | — | −11 % / −21 % / — | — |
| Express | 12,789 | 13,579 | 15,765 | −24 % / −26 % / −23 % | −37 % |
| Fastify | 17,194 | 18,231 | 20,090 | +2 % / 0 % / −1 % | −19 % |
| Hono | 12,180 | 12,855 | 21,477 | −27 % / −30 % / +5 % | −14 % |
| Elysia | 13,506 | 14,019 | 23,795 | −20 % / −23 % / +17 % | −5 % |
| h3 | 12,691 | 13,500 | 17,644 | −24 % / −26 % / −13 % | −29 % |
| NestJS + Express | 10,445 | 11,105 | 12,919 | −38 % / −39 % / −37 % | −48 % |
| NestJS + Fastify | 11,813 | 13,105 | 14,539 | −30 % / −28 % / −29 % | −42 % |
| NestJS + NodeAdapter | 12,255 | 13,305 | 15,554 | −27 % / −27 % / −24 % | −38 % |

Median req/s; CV in Docker 0.3–5.6 %.

- **Measured.** uWebSockets.js is first or second on this platform, ahead of Bun.serve (25.2–25.3 k vs. 24.9 k — within the interpretation threshold).
- **Measured.** Fastify again matches node:http in throughput on every runtime (Δ −1.5…+2.4 %). Its CPU per request at 5,000 req/s differs by −2.6…+2.8 µs (−3.0…+3.8 %, single repetitions) on a baseline of 75–87 µs. Its cost is comparable to the minimal hand-written HTTP layer of the node:http implementation, not zero.
- **Measured.** Elysia on Bun is only 5 % behind Bun.serve.
- **Measured.** NestJS is the most expensive layer: −24…−39 % vs. node:http, −38…−48 % vs. Bun.serve.

### 5.2. Runtime on identical code

- **Measured. Bun / Node.js 24:**
  - ×1.17 — Fastify;
  - ×1.21 — node:http;
  - ×1.23–1.27 — Express and NestJS;
  - ×1.39 — h3;
  - ×1.76 — Hono and Elysia.
- **Measured.** CPU per request on Bun is 9–34 % lower.
- **Measured. Node.js 26 / Node.js 24:** ×1.01–1.11; CPU per request ×0.91–1.03. Exception: ultimate-express — ×0.96 throughput, ×1.14 CPU.

### 5.3. NestJS: three adapters

| Runtime | NestJS + Express | NestJS + Fastify | NestJS + NodeAdapter |
|---|---|---|---|
| Node.js 24 | 10,445 (−18 % vs. Express) | 11,813 (−31 % vs. Fastify) | 12,255 (−27 % vs. node:http) |
| Node.js 26 | 11,105 (−18 %) | 13,105 (−28 %) | 13,305 (−27 %) |
| Bun | 12,919 (−18 %) | 14,539 (−28 %) | 15,554 (−24 %) |

- **Measured.** The order of the adapters is the same as on the Mac: NodeAdapter ≥ Fastify > Express.
- **Measured.** NodeAdapter leads the Express adapter by 17–20 %. Its lead over the Fastify adapter is 1.5 % on Node.js 26 (within the threshold) and 4–7 % on Node.js 24 and Bun — the highest medians, but not always beyond the noise.
- **Measured.** The NestJS layer costs +15…+29 µs of CPU per request (+5…+11 µs on the Mac).
- **Measured.** The Mac observation "NestJS on top of Express costs only −4…−5 % vs. Express" did not reproduce: −18 % here.

### 5.4. Endpoint classes (1 repetition, req/s)

| Implementation | health N24 / N26 / Bun | orders-write N24 / N26 / Bun | write/read N24 |
|---|---|---|---|
| node:http | 64.0 / 70.8 / 69.8 k | 17.2 / 19.3 / 26.4 k | 0.68 |
| uWebSockets.js | 103.8 / 105.8 / — | 32.6 / 31.8 / — | 0.67 |
| Hono | 55.4 / 57.9 / 78.9 | **7.8 / 8.0** / 26.0 | **0.39** |
| h3 | 55.2 / 60.6 / 76.2 | **10.2 / 10.4 / 15.3** | 0.49 |
| Express | 48.7 / 53.9 / 60.1 | 11.7 / 12.2 / 16.9 | 0.65 |
| NestJS + Express | 35.9 / 39.0 / 47.7 | 9.3 / 9.3 / 12.4 | 0.66 |

Full tables: [analysis/tables.md](analysis/tables.md).

- **Measured.** Writes with Hono on Node.js: 0.45 (Node.js 24) and 0.41 (Node.js 26) of node:http; on Bun 0.98.
- **Measured.** h3 on writes: 0.54–0.59 of node:http on every runtime.
- **Measured.** For the others the write/read ratio is 0.6–0.7, like node:http.

### 5.5. Latency and CPU at an equal load of 5,000 req/s (20–48 % of capacity, single repetition)

- **Measured.**
  - p50 0.09–0.17 ms;
  - p99 1.08–2.60 ms (best: Fastify@Node.js 24 1.08 and Express@Node.js 24 1.14; worst: ultimate-express@Node.js 26 2.60);
  - p99.9 1.8–10.6 ms; the longest tails are NestJS (NestJS + Express@Node.js 24: 9.9 ms) and ultimate-express@Node.js 26 (10.6 ms).
- **Measured. CPU per request:**
  - 63.5 µs — uWS@Node.js 24;
  - 65.5 — Bun.serve;
  - 71.0 — Elysia@Bun;
  - 73.5 — Hono@Bun;
  - 74.5 — node:http@Bun;
  - …
  - 111.6 — Hono@Node.js 24;
  - 122.5 — NestJS + Express@Node.js 24.

  The most expensive configuration needs ×1.93 the CPU of the cheapest.
- **Measured. Error paths:** the p50 of errors is ×1.19–1.53 that of successful requests; the most expensive are h3 (×1.48–1.53) and Elysia on Node.js (×1.43–1.53); a 400 with full Zod validation of the body costs 110–250 µs.

### 5.6. Memory and cold start

- **Measured. Idle RSS:**
  - Bun — 52–85 MiB;
  - Node.js — 80–120 MiB;
  - NestJS adds ≈ +20 MiB.
- **Measured.** Peak RSS: Node.js 26 lower than Node.js 24 for all 11 implementations (median ×0.89).
- **Measured. Container cold start to the first 200:**
  - 217 ms — Bun.serve and Hono@Bun;
  - 260–380 ms — most Node.js implementations;
  - 505–540 ms — NestJS on Node.js.

  The in-process start is only part of it; the rest is container start-up.

## 6. Native Linux and Docker on the same system

| | mixed | health | orders write |
|---|---|---|---|
| native / Docker, range over 21 configurations | ×1.06 … ×1.15 | ×1.09 … ×1.53 | ×1.05 … ×1.24 |

- **Measured.** Native is faster for all 21 configurations; the gap is larger on the light health endpoint than on mixed. The outlier is ultimate-express (health ×1.53).
- **Measured.** CPU per request at 5,000 req/s is 1–12 % lower natively (Elysia@Node.js 24 on par with Docker). p99 is mostly similar, but:
  - ultimate-express@Node.js 24 has a native p99 of 8.8 ms vs. 1.65 ms in Docker;
  - NestJS on Node.js has a lower native p99 (0.97–1.07 vs. 1.32–1.70 ms).
- **Measured.** Native peak RSS of Node.js is 1.5–2.3× higher (without a memory limit V8 grows the heap: Hono@Node.js 24 365 vs. 158 MiB); for Bun 1.1–1.2×.
- **Interpretation.** The ≈ 10 % gap on mixed combines the network path (veth/bridge vs. loopback), the memory limit, cgroup accounting and the placement of the load generator. It is not a pure "cost of containerisation". The lighter the request, the larger the share of the network path.
- **Measured.** The native order is the same:
  - uWS 28.4 k;
  - Bun.serve 26.4 k ≈ Elysia@Bun 26.1 k;
  - Hono@Bun 23.5 k;
  - node:http ≈ Fastify (18.9 k on Node.js 24, 22.3–22.8 k on Bun);
  - … NestJS 11.7–17.0 k.

## 7. Behaviour near saturation (load curves, Docker)

![p99 vs. load](../comparison-m4max-vs-amd-ryzen/charts/load-curves.svg)

| Configuration | p99 at 50 / 70 / 85 / 95 % of the maximum, ms | p50 at 95 %, ms |
|---|---|---|
| node:http@Node.js 24 | 1.8 / 4.2 / 12.9 / 1,384 | 889 |
| Bun.serve@Bun | 2.6 / 5.7 / 13.2 / 1,825 | 1,268 |
| Hono@Node.js 24 | 2.3 / 4.6 / 21.9 / 1,182 | 726 |
| NestJS + NodeAdapter@Node.js 24 | 1.6 / 3.8 / 16.6 / 895 | 41 |

- **Measured.** Up to 70 % of the configuration's own maximum, p99 stays within 2–6 ms; at 85 % it grows to 13–22 ms; at 95 % the open model queues: p50 tens to hundreds of milliseconds, p99 up to 1.8 s. The offered rate is still reached, at the cost of the queue.
- **Interpretation.** For these four architectures in this setup the knee lies between 70 and 85 % of the closed-model maximum. This is a property of one process with 64 connections and Poisson-like arrivals in this workload, not a universal rule for every backend; single repetitions per point.
- **Measured.** CPU per request falls with load (node:http: 87 → 63 µs from 5k to 95 %): more events are batched per event-loop iteration.

## 8. Anomalies and diagnostics

These experiments are separate from the main series: profilers and `--trace-gc` change the behaviour of the measured process. Details: [diag/summary.md](diag/summary.md) and [analysis/extras.md](analysis/extras.md).

### 8.1. Hono on Node.js: slow writes

- **Measured (main series).** orders-write of Hono: 0.45 and 0.41 of node:http on Node.js 24 and 26, 0.98 on Bun (Mac: 0.53 / 0.51 / 1.01).
- **Measured (profile, native, 3,000 req/s).**
  - CPU per request 2.2× that of node:http (206 vs. 92.5 ms per 1,000 requests).
  - p99 7.5 ms vs. 0.31 ms for node:http.
  - Busy CPU: node core 40 %, of which `undici` (Node.js's Web Request/Response/Headers) 12.4 % and Web Streams ≈ 5 %; hono 10.7 %; @hono/node-server 5 %.
  - On Bun these objects are native and the same operation costs as much as with node:http.
- **Context (documentation).** In `@hono/node-server`, `autoCleanupIncoming` defaults to `true`; for non-GET/HEAD requests the adapter then wraps the incoming body stream (via `Readable.toWeb`). The adapter's README notes that disabling the option can improve performance when only trusted clients connect. This study used the defaults and did not test that option (it would change the implementation).
- **Interpretation.** Consistent with the hypothesis that the main cost is creating Web-standard request/response objects and reading the body through Web Streams on Node.js, rather than Hono's router. Causation is not proven; that needs an A/B variant of the adapter.

### 8.2. h3: slow writes on every runtime

- **Measured.** On Node.js: `undici` 6.2 %, Web Streams ≈ 6 %, h3 9.6 %, p99 3.7 ms at 3,000 req/s. On Bun: `onRSDefaultControllerStartFulfilled` (Bun's ReadableStream) 7 %, Zod 10 %.
- **Context (documentation).** In h3 v2 `event.req` is a Web `Request` (via srvx); the body is read with Web Request methods.
- **Interpretation.** The body is consumed through Web Streams on both runtimes. This is consistent with slow writes on Bun as well, but does not prove the cause.

### 8.3. ultimate-express slower on Node.js 26

- **Measured (profiles).** GC takes 37.5 % of busy CPU on health on Node.js 26 vs. 6.1 % on Node.js 24; on mixed 13.2 % vs. 6.3 %.
- **Measured (heap configuration).** Node.js 26 starts with half the young generation (new space 0.5 vs. 1 MiB); heap limit in the 1 GiB container 536 vs. 560 MiB.
- **Measured (intervention).** ultimate-express, health, closed model, Docker, 15 s:

  | Variant | req/s | Scavenges | Mark-compacts |
  |---|---|---|---|
  | Node.js 24, defaults | 73,710 | 817 | 41 |
  | Node.js 26, defaults | 57,032 | 1,346 | 335 |
  | Node.js 26, `--max-semi-space-size=16` | 57,543 | 669 | 331 |
  | Node.js 26, `--max-semi-space-size=32` | 58,527 | 402 | 199 |
  | Node.js 24, `--max-semi-space-size=32` | 58,635 | 391 | 192 |

- **Measured (main series).** The mixed repetitions of ultimate-express@Node.js 24 are bimodal: 15.7 / 14.0 / 15.9 / 14.4 / 15.5 / 14.2 k req/s; Node.js 26 is stable at the lower level (14.3–14.5 k). On the Mac, Node.js 24 also had a low outlier (30.8 k vs. 33.3–33.5 k).
- **Conclusions.**
  - The hypothesis "Node.js 26 is slower because of a smaller young generation" was **not supported**: a larger young generation does not restore throughput on Node.js 26 and lowers it on Node.js 24.
  - Throughput correlates with the frequency of incremental mark-compact cycles.
  - **Interpretation.** ultimate-express is sensitive to V8's GC regime; Node.js 24 runs in two regimes, Node.js 26 consistently in the unfavourable one.
  - The exact mechanism (old-generation growth heuristics of V8 in Node.js 26, possibly uWS external memory) remains open; the cause of the regression is not established.

### 8.4. NestJS tails on Node.js 24

- **Measured.** At 70 % here, the p99.9 of NestJS + Express is 11.6 ms on Node.js 24 and 22.8 ms on Node.js 26 — no Node.js 26 improvement as on the Mac; the CV of p99 at 70 % reaches 65 %.
- **Measured (`--trace-gc`, 70 %, 45 s).**
  - The longest GC pause for NestJS: 5.0–6.8 ms; for node:http 2.9–3.1 ms.
  - Node.js 26 runs about twice as many GC events, almost all scavenges (2,281 vs. 1,148 for NestJS + Express), with a shorter p99 pause (0.73 vs. 2.72 ms).
  - The request p99.9 in these runs was 6.6–9.9 ms.
- **Conclusion.** The hypothesis that GC pauses are the main explanation of the NestJS tails on Node.js 24 **did not receive sufficient support**: the measured pauses are shorter than the observed tails, and the Node.js 24 vs. 26 difference from the Mac did not reproduce. GC may still contribute.
- **Interpretation.** Tails at 70 % are dominated by queueing in a single-threaded event loop under irregular arrivals and reproduce poorly (CV of p99 up to 65 %); they cannot be ranked without more repetitions.

### 8.5. Peak RSS of Node.js 26

- **Measured.**
  - Lower for 11 of 11 implementations on both platforms.
  - Node.js 26 runs about twice as many scavenges with the same maximum heap after GC (27–41 MB).
  - Node.js 26 starts with half the young generation.
- **Interpretation.** A smaller young generation explains a lower peak RSS. Three independent signals agree, but no memory intervention was run.

### 8.6. Fastify vs. node:http, Elysia vs. Bun.serve

- **Measured. Fastify:** its own code takes 14.5 % of busy CPU plus find-my-way 1.2 %. In the node:http implementation the same work (routing, serialisation, headers) is done by the implementation's own code (20.5 %). The total CPU per request is the same within ±3 µs.
- **Interpretation.** Fastify's measured cost is comparable to the cost of the minimal hand-written HTTP layer that the node:http implementation also pays; equal throughput does not mean zero overhead.
- **Measured. Elysia on Bun:** its own layer takes 3.9 % of busy CPU; the profile is almost identical to Bun.serve; business logic takes 51–54 %.

### 8.7. What the workload itself shows

- **Measured.** `getAdminStats` (1 % of mixed requests) takes 10–26 % of CPU in every mixed profile; `listProducts` another 8–17 %.
- **Interpretation.**
  - In a realistic mix a few heavy endpoints dominate CPU, and differences between frameworks are diluted. The framework matters most for light, frequent endpoints (health, auth, reads by id) and for writes.
  - In applications with a database this dilution is likely to be stronger; that was not measured here (see the comparison report, open questions).

## 9. Limitations

- A KVM guest without host-level vCPU pinning: SMT contention invisible to steal is possible. Absolute numbers describe this VM, not bare-metal Ryzen.
- Host frequency, temperature and boost state were not observed.
- Docker mixed: 4 repetitions; open model at 5,000 req/s: 1 repetition (plan shortened, § 1). p99 and p99.9 at 70 % are noisy.
- Bun in this study is build `a7733435c`; on the Mac the native build was `826ef2a6f` (the revision inside the Mac image was not recorded). Base images are pinned by digests resolved for this study.
- Profiles and `--trace-gc` ran at one load level and perturb the process; findings are "consistent with", not "caused by".
- The commit SHA was not recorded automatically (§ 2); the source revision is documented in [host-notes.txt](host-notes.txt) and [docs/reproducibility.md](../../docs/reproducibility.md), and the image IDs in [images/images.lock.json](images/images.lock.json).
- In-memory, CPU-bound workload without a database, cache or external services; the results do not transfer directly to applications dominated by I/O.

## 10. Links

- **Tables:** [analysis/tables.md](analysis/tables.md), [analysis/extras.md](analysis/extras.md); machine-readable [analysis/analysis.json](analysis/analysis.json), [analysis/extras.json](analysis/extras.json).
- **Charts:** [analysis/charts/](analysis/charts/) and the cross-platform charts in [../comparison-m4max-vs-amd-ryzen/charts/](../comparison-m4max-vs-amd-ryzen/charts/).
- **Raw data:** [docker/runs/](docker/runs/), [native/runs/](native/runs/), [ready-check/](ready-check/), [calibration/](calibration/), [sentinel/](sentinel/), [curves/](curves/), [diag/](diag/) (CPU profiles themselves are not in the repository, only their summaries), [diag-intervention/](diag-intervention/).
- **Course of the study:** [study-state.json](study-state.json), [logs/](logs/), [monitor.ndjson](monitor.ndjson), [host-notes.txt](host-notes.txt), [images/images.lock.json](images/images.lock.json).
- **Method:** [docs/methodology.md](../../docs/methodology.md), [docs/amd-study-plan.md](../../docs/amd-study-plan.md), [docs/running-the-study.md](../../docs/running-the-study.md), [docs/reproducibility.md](../../docs/reproducibility.md).
