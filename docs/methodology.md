# Methodology

This benchmark is an engineering study, not a "hello world" leaderboard. Every number must be
traceable to a raw record, every configuration must be reproducible, and objective measurements
are kept separate from expert judgement.

## 1. Factors and configurations

A **target** is `backend × runtime × environment`, e.g. `express@node24-docker`.

| Factor | Levels |
|---|---|
| Framework | one directory per implementation (`backend-*`, 12 in total — see [backends.md](backends.md)), same contract, same shared domain code |
| Runtime | Node.js 24.22.3, Node.js 26.13.1, Bun 1.4.5 (exact versions are asserted at preflight) |
| Environment | `docker` (primary: Linux, server and generator on disjoint `--cpuset-cpus`) and `native` (secondary, reduced: Express, Hono and the three NestJS adapters on Node.js 24 and Bun) |

The **same compiled JavaScript and the same production `node_modules`** (`pnpm deploy --prod`) run on
every runtime. Docker images share one Debian 13 base family (`*-trixie-slim`).

**Comparability rules.** Compare runtimes and frameworks *within* one environment. Native and Docker
numbers are never compared directly: CPU isolation, the network path (loopback vs. VM bridge),
the OS scheduler and the memory accounting differ. Node.js 26 is Docker-only by policy.

## 2. Workload

The load generator (`bench/src/loadgen`, Node.js 24 + undici, `worker_threads`) replays a
deterministic, shuffled pool of 2 000 concrete requests with exact endpoint proportions; each
connection walks the pool in its own permutation (a shared order keeps connections in lock-step and
biases per-endpoint latency).

| Scenario | Mix | Measures |
|---|---|---|
| `health` | 100 % `GET /health` | framework floor (routing + JSON) |
| `auth-me` | 100 % `GET /me` | JWT verification + lookup |
| `catalog` | 60 % product list (filters/sort/pages), 40 % product detail | query validation, CPU-bound filtering, DTO mapping |
| `orders-read` | 50 % order list, 50 % order detail | authenticated reads with data scoping |
| `orders-write` | 100 % `POST /orders` | body parsing, nested strict validation, pricing, 201 + Location |
| `mixed` (primary) | 25 % product list, 15 % product detail, 10 % me, 15 % order list, 10 % order detail, 12 % create order, 3 % invalid order (400), 2 % foreign order (404), 2 % unknown product (404), 2 % anonymous (401), 2 % login, 1 % admin stats, 1 % admin forbidden (403) | realistic API traffic including error paths |

Every request in the pool has an expected status; any other status or transport failure is an error.

## 3. Load models

- **Closed model** (max throughput): `C` keep-alive connections, one request in flight each, no
  pipelining. Reports the saturation throughput; latency is dominated by queueing (Little's law)
  and is reported only for completeness.
- **Open model** (latency at a given load): constant arrival rate, independent of responses.
  Latency is measured from the **intended** send time, which corrects coordinated omission
  (as in wrk2 / `oha --latency-correction`). Rates are either absolute (same offered load for all
  targets) or relative (a share of the target's own closed-model median throughput). The generator
  records its own dispatch lag (intended → actual send, p99 ≈ 20–50 µs) and, separately, the share
  of requests that had to wait for a free client connection (client-side queueing).

Full-study defaults validated by the pilot (`bench/plans/full-docker.json`, ≈ 10.5 min per target):
closed `mixed` with 30 s warm-up × 3 repetitions, the warm-up recorded per second so that convergence
is verified for *every* target (last 5 s of warm-up vs. the measurement window; the separate
90-second `warmup-check` run of the pilot is optional); per-class scenarios
with 20 s warm-up; open model at a fixed 5 000 req/s (equal load for every target, the cleanest
CPU-cost comparison) and at 70 % of each target's own maximum (behaviour near saturation; 85 % proved
too sensitive to be reproducible), 2 repetitions each.

**Accounting.** Throughput counts requests *started* inside the window; every one of them is awaited
and enters the latency statistics. The generator also counts responses *completed* inside the window;
the two must agree within 0.5 % (flagged otherwise), which bounds edge effects of in-flight requests.

## 4. Procedure of one run

1. Start a **fresh** server process/container; wait for the first `200` from `/health`.
2. Idle settle (2 s) → resource sample (*idle*).
3. Generator: login (setup), **warm-up**, **measurement window**, phase markers on stderr.
4. Server CPU and RSS are sampled exactly at the `measure` and `end` markers, and every second.
5. Post-load settle (3 s) → sample (*post*); SIGTERM.

Targets are interleaved per repetition round in a seeded random order, so slow drifts of the
machine are spread over all targets instead of biasing one.

## 5. Metrics

**Objective, measured**

| Metric | Definition |
|---|---|
| Throughput | requests started in the measurement window ÷ window length |
| Latency p50/p90/p95/p99/p99.9/max | HdrHistogram (3 significant digits, µs); open model: from intended start |
| Service time | send → last byte, without generator-side waiting |
| Error rate | unexpected status or transport failure ÷ requests |
| CPU per request | server process user+system CPU (all threads) over the window ÷ requests in that window — the cost metric that matters for capacity planning |
| Server cores | the same CPU ÷ wall time (1.0 = one saturated core) |
| RSS idle / peak / post | resident set size of the server process; Docker additionally reports kernel `VmHWM` |
| Cold start | spawn (`docker start`) → first 200 on `/health`; plus in-process time to `listen` |
| Stability | closed: CV of throughput between runs and of per-second throughput within a run; open: CV of p99 and of CPU per request between runs; in-run drift (first vs last 5 s); warm-up settle second |
| Bytes per response | per endpoint (serialisation size; semantic equality is checked separately, see §7) |
| Static metrics | framework LOC, direct and transitive production dependencies, production install size, Docker image size (and app share), clean build time, contract-suite duration |

**Expert assessment (kept separate, never mixed into measured tables)**: architecture, type safety,
ecosystem, maturity, maintainability, developer experience, suitability for project types.

## 6. Measurement instruments

| Environment | CPU time | Memory |
|---|---|---|
| native (macOS) | `ps -o time` of the server pid (10 ms resolution) | `ps -o rss` |
| docker (Linux) | `/proc/1/stat` utime+stime of the server (PID 1, all threads; CLK_TCK=100) | `/proc/1/status` VmRSS / VmHWM |

macOS RSS includes shared pages and differs from Linux accounting — another reason not to compare
environments directly.

## 7. Validity checks

- Contract suite (74 black-box tests) on a fresh server before measuring every target.
- **Response equivalence** (differential testing): on another fresh server, ~4 000 deterministic
  requests (every contract error path plus the `mixed` and `catalog` pools) are replayed and every
  response — status, media type, `Location`, `WWW-Authenticate`, presence of `x-request-id`, absence of
  `x-powered-by`/`etag`, and a hash of the canonical JSON body (keys sorted; issued tokens and creation
  timestamps of new orders normalised) — must equal the golden transcript recorded from the reference
  implementation (`bench/fixtures/equivalence-golden.ndjson`). Byte-length differences of semantically
  equal bodies (key order, whitespace) are reported separately. A target that fails is not measured.
- Exact runtime versions asserted natively and inside every image.
- Validity flags in every summary: error rate > 0.1 %; closed runs where the server used < 0.9 core
  (not server-bound); generator event-loop utilisation > 0.85 (closed) or dispatch lag p99 > 0.5 ms
  (open); open runs that could not sustain the offered rate; |in-run drift| > 5 %; started vs completed
  throughput differing by > 0.5 %; abandoned requests.
- **Generator headroom.** Calibrated against a trivial `Bun.serve` target: ≈ 250–320 k req/s in Docker with
  4 workers on 6 vCPUs. The fastest real backend (raw uWebSockets.js, `health`) reached ≈ 220 k req/s with the
  server saturated (0.97 core) and the generator at ELU 0.78 — about 10 % headroom; heavier scenarios are far
  below. Runs above the 0.85 threshold are flagged and reported as "≥ value" rather than ranked.
- **The generator configuration is a constant of the study.** With 6 workers on 10 vCPUs the same servers
  delivered *less* throughput (≈ 180 k instead of 220 k req/s): requests arrive in smaller bursts, so the
  single-threaded server batches fewer of them per event-loop iteration. Workers, connections and cpusets
  are therefore identical for every target of a plan and recorded in each result.

### Findings of the methodology pilot

Before the other frameworks were implemented, a pilot on Express (5 runtime/environment
configurations, 105 load runs, Mac Studio M4 Max, 2026-11-30) validated the harness. Its raw data are
not part of this repository; the findings that shaped the method are:

- **Warm-up.** Most targets settled within 5–10 s, but Express on Node.js 24 in Docker ran 6–9 % slower
  for the first ≈ 25–30 s (reproduced twice) → 30 s warm-up for the primary scenario, an in-run drift
  check (first vs. last 5 s) and a warm-up convergence check in every analysis.
- **Open-model precision.** 1 ms timers added ≈ 0.9 ms to measured latency (timer granularity, workers
  in phase) → sub-millisecond spin dispatch with per-worker phase offsets (dispatch lag p99 ≈ 20–40 µs);
  scheduler lag and waiting for a free client connection are reported separately.
- **Near-saturation tails are fragile.** At 85 % of the closed-model maximum p99 ranged 1.5–17 ms and
  depended strongly on the client connection limit → 70 % of own maximum plus a fixed absolute rate.
- **Generator cross-check.** On identical single-URL runs the generator agreed with autocannon 9.0.0
  within ±1 % natively and ±1–3 % in Docker on a heavier endpoint; on a light endpoint autocannon itself
  was the bottleneck (≈ 60 k vs. 67 k req/s).
- The native macOS ceiling observed in calibration, the memory-limit effect on V8 sizing and the constant
  generator configuration (above and in §8) were also found in the pilot.

## 8. Known limitations

Platform-specific differences of the second study (AMD Ryzen 7 H 255 in a Proxmox KVM guest) and its
hypotheses are documented in [amd-study-plan.md](amd-study-plan.md).

- **Statistical interpretation.** Results are medians of 3–5 interleaved repetitions with the between-run
  coefficient of variation; no confidence intervals or formal tests are computed. Differences below 5 % are
  reported as *not distinguishable* — a practical threshold derived from the observed run-to-run variation,
  not a formal equivalence test (equal medians do not prove equal performance, and equal throughput does not
  mean equal cost: compare CPU per request at equal load). Endpoint classes are single repetitions and are
  interpreted only for differences above about 10 %; tail percentiles near saturation (p99.9 at 70 %) only for
  differences of 1.5× or more.
- **Diagnostics are not causal proof.** CPU profiles and GC traces (separate experiments, never part of the
  comparison tables) show where time is spent under a profiler at one load level; they can make a hypothesis
  more or less plausible. Causal statements would require interventions that change the implementations.
- **Saturation behaviour is setup-specific.** The latency knee observed between 70 and 85 % of a process's own
  closed-model maximum applies to one process, 64 connections and this workload — not to every backend.
- One process per server (no clustering), by design of this study.
- Shared business logic and validation: the study isolates the cost of the HTTP layer, routing,
  middleware/DI and error handling. Framework-native validators/serialisers (TypeBox/Ajv,
  class-validator, response schemas) are a possible separate track, not part of the main comparison.
- **Native macOS ceiling (observed in calibration):** in the pilot's calibration on the Mac Studio a trivial
  single-process server reached ≈ 47 k req/s natively while neither the server nor the generator was CPU-bound
  (the same generator reached ≈ 319 k req/s in Docker). This is the observed limit of that setup — the macOS
  network path with this generator configuration — not a general limit of macOS. Native macOS is therefore a
  secondary "workstation" view and excludes light-endpoint scenarios; Linux (Docker, or bare metal with `taskset` pinning via `plan.native`)
  is the primary environment.
- macOS cannot pin CPUs; native results include OS scheduling noise and P/E-core placement.
- Container memory limits change V8 heap sizing (lower RSS in Docker than natively).
- Docker Desktop vCPUs are host threads: `--cpuset-cpus` isolates server and generator from each
  other but not from macOS. The number of other containers running in the VM is recorded in `environment.json` (only the
  count: names and images of unrelated containers are deliberately not stored).
- The generator runs on the same machine (separate cores in Docker); its headroom is reported per run.
- The workload is synthetic and in-memory: no database or network I/O. Results describe framework and
  runtime overhead under CPU-bound request handling, which is an upper bound of their influence in
  I/O-heavy production systems.
