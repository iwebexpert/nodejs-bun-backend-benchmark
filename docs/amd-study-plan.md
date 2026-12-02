# AMD Ryzen study plan (second platform)

> **Results:** [results/2026-12-02-amd-ryzen/REPORT.md](../results/2026-12-02-amd-ryzen/REPORT.md) · cross-platform analysis: [results/comparison-m4max-vs-amd-ryzen/REPORT.md](../results/comparison-m4max-vs-amd-ryzen/REPORT.md). This page documents the design as planned and as run.

The second study runs on a GMKtec mini PC with an **AMD Ryzen 7 H 255** (Zen 4, 8 cores / 16 threads,
AVX-512) inside a dedicated Proxmox VE KVM guest (Ubuntu 24.04, kernel 6.8, 14 vCPU of CPU type `host`,
32 GiB, ballooning and KSM off). Its purpose is not only to repeat the Apple M4 Max measurements on x86-64,
but to test whether their patterns reproduce, to probe the anomalies found there and to answer questions
the first platform could not.

## Comparability with the Apple M4 Max study

Identical: the 12 implementations and their code, dependency versions (`pnpm-lock.yaml`), Node.js 24.22.3,
Node.js 26.13.1 (Docker only), Bun 1.4.5, the Order Lab API, data set, validation, authorisation, scenarios,
metric definitions, 64 connections, 4 generator workers, warm-up and window lengths of the Docker plan,
one server process with 2 vCPU and 1 GiB.

Different, by design or by necessity — every comparison across machines uses ranks and ratios only:

| Aspect | M4 Max (2026-12-01) | AMD Ryzen 7 H 255 | Consequence |
|---|---|---|---|
| Docker | Docker Desktop: Linux VM on macOS | Docker Engine directly in the Linux guest | no extra VM layer in the AMD Docker path |
| CPU | 10 P + 4 E cores, vCPUs float over P/E cores | 14 vCPU threads float over 8 cores / 16 SMT threads of the host | an SMT sibling may be shared; measured as steal and run-to-run variance |
| Native | macOS, unpinned, 15 targets, reduced scenarios (≈ 47k req/s ceiling observed natively in calibration) | Linux, pinned with `taskset`, all 21 targets, same windows as Docker | Linux native is a full environment, not a secondary view |
| Mixed closed repetitions | 3 (+2 supplementary when unstable) | 4 Docker / 3 native (+2 supplementary when unstable) | narrower intervals on AMD |
| Docker images | rebuilt per stage (image IDs changed: BuildKit attestations) | built once, attestations off, bases pinned by digest, IDs verified before every stage | identical images all night |
| Base images | tags resolved at build time | the same tags pinned by index digest (`docker/base-images.json`) | Debian base layers may differ from the M4 Max images; runtime versions are identical |
| Bun build | native `1.4.5+826ef2a6f` on macOS | `1.4.5+a7733435c` natively and in the image | different build revisions of the same release |
| Interference metrics | load average, macOS thermal state | per-run steal/busy per vCPU group, per-minute steal, memory, disk | runs with steal > 2 % are flagged |
| Temperature / frequency | thermal warnings only | not visible inside the guest | host-side observation recommended (read-only) |

## Night plan (as run on 2026-12-02: ≈ 9.3 h expected, budget 10.5 h; optional stages are budget-gated)

Adjusted at the start of the night so that the analysis could be finished the same morning: Docker mixed × 4
(planned × 5), open 5 000 req/s × 1 in Docker and natively (planned × 2), load curves 4 targets × 3 levels
(planned 6 × 4). All 53 targets and all scenario types were kept. vCPU pinning was not applied (the Proxmox
host was not reachable from the workstation); see `results/2026-12-02-amd-ryzen/host-notes.txt`.

| Stage | Content | Runs | ≈ min |
|---|---|---|---|
| preflight, build, images | versions, load and steal settle, free disk; `pnpm install --frozen-lockfile`, build, typecheck, unit tests; 33 images built once and locked | — | 10 |
| ready-check (gate) | 7 targets, one per runtime/environment incl. first-time native Elysia, h3, ultimate-express | 14 | 5 |
| calibration | generator headroom: health and mixed on uWebSockets.js and Bun.serve, Docker and native | 8 | 4 |
| sentinel start / mid / end | node:http@Node 24 and Bun.serve in Docker, mixed closed — session drift | 6 | 7 |
| **Docker series** | 32 targets: mixed closed × 4, five endpoint classes × 1, open 5 000 req/s × 1, open 70 % × 2 | 384 | 352 |
| **native series** | 21 targets: mixed closed × 3, health × 1, orders-write × 1, open 5 000 req/s × 1 | 126 | 127 |
| supplement | +2 mixed repetitions where CV > 5 % (Docker) / 3 % (native), drift > 5 % or errors | ≤ ~20 | ≤ 25 |
| load curves | 4 targets × open 50 / 85 / 95 % of own maximum (5 000 req/s and 70 % come from the main series) | 12 | 11 |
| diagnostics | 27 experiments: CPU profiles, GC traces, heap configuration | 26 load + 1 | 20 |
| static, report | static metrics, summaries, tables, charts (10 min are always reserved before the deadline) | — | 5 |
| reserve | interference pauses and re-measurements | — | ≈ 60 |

Every target is also contract-tested (74/74) and checked for response equivalence (4 038/4 038) on a fresh
process before it is measured, and cold-started five times.

## Hypotheses and targeted experiments

Each item states the observation on the M4 Max, the hypothesis and how this study tests it. Refutation is a
valid outcome.

1. **Hono on Node.js: POST /orders at half the speed of node:http, not on Bun.** Hypothesis: the
   `@hono/node-server` conversion of the Node.js request body into a Web `ReadableStream`/`Request`. Tests:
   orders-write in the Docker and native series (both runtimes), CPU profiles of orders-write at a fixed
   3 000 req/s for node:http, Fastify, Express, Hono, h3, Elysia on Node.js 24 and node:http, Bun.serve,
   Hono, h3 on Bun — self time by package shows where the cost sits.
2. **h3: slow writes on every runtime, expensive error paths.** Hypothesis: `readValidatedBody`/error
   handling in h3 2.0.8 rather than the runtime. Tests: the same profiles (h3 on Node.js and Bun),
   error-path cost table from the open 5 000 req/s runs.
3. **ultimate-express: slower on Node.js 26, high CPU and tails at 70 %.** Hypothesis: interaction of its
   native uWS layer with Node.js 26, or the Express-compatibility path without request batching. Tests: the
   main series (now native as well), CPU profiles of health and mixed on Node.js 24 vs 26 in Docker.
4. **NestJS on Node.js 24: p99.9 of 12–16 ms at 70 % load (4–5 ms on Node.js 26).** Hypothesis: major GC
   pauses. Tests: `--trace-gc` for Nest + Express, Nest + NodeAdapter and node:http (control) on Node.js 24
   and 26 at 70 % of their own maximum (45 s windows) — pause counts, p99, maximum, > 5 ms events.
5. **Node.js 26 had a lower peak RSS than Node.js 24 for all 11 backends.** Tests: heap configuration
   (heap limit, young-generation space sizes) of both runtimes inside the 1 GiB container and natively;
   heap sizes after GC from the traces; RSS from both series.
6. **Docker vs native differed by ×0.64–0.86 on macOS (OS network path).** On Linux Docker runs without an
   extra VM: the same targets in Docker and natively on the same vCPUs isolate the cost of the container
   network path (veth/bridge) and of the memory limit. Health (lightest endpoint) shows the network-path
   share most clearly.
7. **Generator saturation on the fastest servers** (ELU 0.81 on uWS health on the M4 Max). Calibration
   stage and per-run ELU; lower-bound flags above 0.85; native Linux loopback may be faster than Docker.
8. **Drift, instability and session differences.** Five repetitions in Docker, sentinels at the start,
   middle and end of the night, per-run steal and housekeeping-vCPU activity, per-second drift and warm-up
   convergence for every run.
9. **Web-standard overhead and the near-zero cost of Fastify and Elysia.** Profiles of mixed at 5 000 req/s
   for node:http, Fastify, Hono, NestJS (Node adapter) on Node.js 24 and Bun.serve, Elysia on Bun.

## New questions the second platform can answer

- Do the rankings and runtime ratios (Bun / Node.js 24, Node.js 26 / 24) hold on x86-64 with AVX-512 and
  a different memory hierarchy (Zen 4, 16 MiB L3) — or were they Apple-silicon specific?
- What is the real cost of a container on Linux when there is no Docker Desktop VM?
- How do latency, tail stability and CPU per request change along the load curve (30–95 % of maximum), and
  where is the knee for each architecture (low-level, mainstream, Web-standard, DI-heavy)?
- Which frameworks degrade first under hypervisor interference (steal)? Per-run steal makes it visible.
- Do the first-time native targets (Elysia on Node.js, h3, ultimate-express, uWebSockets.js) behave as in
  Docker?

## Interference policy (fail closed)

| Level | Rule | Action |
|---|---|---|
| Before the study (preflight) | within 30 min: load1 < 1.0, load5 < 1.5, guest steal ≤ 0.5 % in **3 consecutive** 30-s probes, MemAvailable ≥ 16 GiB, no non-benchmark container running, ≥ 8 GiB free disk; exact runtime versions | otherwise the study **does not start** (state `failed`, nothing measured) |
| Before every run | guest-wide steal ≤ 1 % over the idle-settle window | wait in 5-s probes up to 5 min, then stop the harness (exit 75) |
| Every run | steal ≤ 3 % on the server and the generator vCPUs during the measurement window | above: **invalid** — not recorded as a result (kept under `disturbed/`), re-measured up to 2 times; still disturbed → harness stops (exit 75) |
| Harness stopped for interference | the orchestrator re-runs the preflight probes every 30 s | resumes the same stage when 3 consecutive probes pass; never past the deadline (stage stays resumable) |
| Recorded runs with 1–3 % steal | kept | flagged in the summary |
| Unstable groups | closed mixed CV > 5 % (Docker) / 3 % (native), drift > 5 % or errors | +2 repetitions if ≥ 60 min of budget remain |

## Interpretation rules and limitations

- **Low steal does not prove the absence of SMT contention.** Steal counts only time a vCPU was runnable but
  not running. A vCPU that runs on a host thread whose SMT sibling is busy (another vCPU of this guest or host
  work) is slower without any steal. Without host-side pinning this is invisible from the guest; the
  optional pinning below removes it for the server vCPUs, sentinels and run-to-run variance bound it.
- **Docker vs native is not purely the cost of containerisation.** The two series differ in the network path
  (veth/bridge and netfilter vs loopback), the 1 GiB memory limit (V8 heap sizing and GC frequency), cgroup
  accounting, seccomp/AppArmor syscall filtering and the placement of the load generator (container vs host
  process). The comparison describes "this application in Docker vs as a host process on the same vCPUs"; it
  is not attributed to a single cause.
- **Similar throughput does not mean zero overhead.** The closed-model maximum is bounded by one saturated core
  and a mix can average costs out. CPU per request at equal load, latency distributions, memory, cold start and
  error-path cost can still differ; "within noise" means "not distinguishable with this design".
- **Profiles do not prove causality.** Sampling profiles show where CPU time is spent under a profiler (with
  runtime-specific overhead, inlining that attributes time to callers, one load level). They make a hypothesis
  more or less plausible; a causal claim would need a controlled intervention (e.g. the same handler with a
  different body-reading path), which this study does not perform because implementations must not be tuned.
  Findings are reported as "consistent with", not "caused by".
- **Bun builds and base layers limit cross-machine comparability.** Bun 1.4.5 is `826ef2a6f` natively on the M4
  Max and `a7733435c` natively and in the image on AMD (the revision inside the M4 Max image was not recorded).
  Base images are pinned by digest resolved for this study; their Debian layers may differ from the images
  built on the M4 Max. Runtime versions are identical; within the AMD study native and Docker Bun are the same build.
- **Node.js 26 "native" heap.** Node.js 26 is Docker-only by policy, so its native heap sizing is approximated by
  a container *without* a memory limit (V8 sizes the heap from the memory it can see). The same proxy is
  measured for Node.js 24 and Bun next to true native processes, which shows how close the proxy is.
- **Host CPU policy is unchanged and unobserved.** AMD boost, governor, EPP, SMT and the CPU-vulnerability
  mitigations stay as configured; host temperature and frequency are not monitored. Frequency or thermal
  variation therefore cannot be attributed directly; sentinels (start/middle/end), run-to-run CV and in-run
  drift are the indicators. The guest's mitigations are recorded in `environment.json`.
- **Equal absolute load is not equal relative load across machines.** 5 000 req/s is ≈ 10–20 % of capacity on the
  M4 Max and roughly 20–40 % in the AMD guest; cross-machine latency comparisons use the relative load curves.

## Optional per-vCPU pinning (operator, on the Proxmox host)

[`bench/scripts/proxmox-vcpu-pin.sh`](../bench/scripts/proxmox-vcpu-pin.sh) pins the 14 vCPU threads of the
running guest so that the server vCPUs (2–3) own two physical cores whose SMT siblings stay unused, the load
generator gets four cores, and QEMU service threads (main loop, I/O threads, workers, vhost) stay on cores 0–1.
It verifies the host SMT topology and that all 14 vCPU threads exist, saves the original affinity of every QEMU
thread, pins, verifies, rolls back automatically on any error, and `restore` reverts exactly (threads created
later get the main thread's original affinity). A guest restart drops the pinning. Whether it was applied is
recorded by the operator in `results/<id>/host-notes.txt`.
