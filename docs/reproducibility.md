# Reproducibility and provenance

This page records exactly what was run, with which versions, and every known deviation — so that the results can be checked and repeated. Historical raw records are never edited to look more reproducible than they were; clarifications live here and in the study reports.

## Versions

| Component | Version |
|---|---|
| Node.js | 24.22.3 (natively and in `node:24.22.3-trixie-slim`); 26.13.1 only in Docker (`node:26.13.1-trixie-slim`) |
| Bun | 1.4.5 — Apple M4 Max native build `1.4.5+826ef2a6f`; AMD native build and the `oven/bun:1.4.5-slim` image used there `1.4.5+a7733435c`; the revision inside the image used on the M4 Max was not recorded |
| pnpm | 12.23.0 (`packageManager` in `package.json`; dependencies locked in `pnpm-lock.yaml`) |
| TypeScript | 7.0.2 |
| Docker Engine | 29.10.1 (Docker Desktop on macOS; Docker Engine in the Linux guest) |
| Frameworks | express 5.3.0, fastify 5.12.8, hono 4.13.23 + @hono/node-server 2.1.11, elysia 1.4.32 + @elysiajs/node 1.4.5, h3 2.0.8, @nestjs/* 12.6.3, ultimate-express 2.2.4, uWebSockets.js v20.72.0 (GitHub tag, commit recorded in `pnpm-lock.yaml`), zod 4.6.7 |

## Docker images

- **Apple M4 Max study (`2026-12-01-m4max`):** base images resolved from the tags above at build time; no digest pinning. Image IDs are recorded in `results/2026-12-01-m4max/docker/environment.json`. With the containerd image store, BuildKit attached provenance attestations, so image IDs changed between harness stages even when nothing was rebuilt (the content was not changed).
- **AMD study (`2026-12-02-amd-ryzen`):** base images pinned by multi-architecture index digest in [`docker/base-images.json`](../docker/base-images.json); attestations disabled (`--provenance=false --sbom=false`); all 33 images built once at the start of the night and their IDs locked in `results/2026-12-02-amd-ryzen/images/images.lock.json` (including the runtime version reported inside each image). Every later stage verified the IDs (9 checks, 0 mismatches). A cached rebuild was verified to reproduce identical IDs.
- The Debian layers of the pinned images may differ from the layers the M4 Max study pulled by tag; the runtime versions are identical.

## Source code that produced each study

- **Apple M4 Max.** The study ran on 30 Nov – 1 Dec 2026, before the repository's first commit; `git.commit` is therefore `null` in its `environment.json`. The first commit ("Add 12 Node.js/Bun backends, benchmark harness and M4 Max study") contains that code plus small post-study changes listed in [the report § 15](../results/2026-12-01-m4max/REPORT.md#15-infrastructure-changes-during-this-stage) (per-plan progress files, relative paths in logs, privacy of `environment.json`), none of which affects measurement.
- **AMD Ryzen 7 H 255.** The study ran from the commit "Prepare AMD study: Linux orchestrator, image lock, interference control" plus an adjustment of four plan/profile files made just before the start (recorded in `results/2026-12-02-amd-ryzen/host-notes.txt`). The files in [`bench/plans/amd/`](../bench/plans/amd/) and [`bench/study-profiles/amd-ryzen.json`](../bench/study-profiles/amd-ryzen.json) in this repository are the as-run versions. The commit SHA was **not** recorded automatically: git, running under the transient systemd unit without `HOME`, could not read its `safe.directory` setting (the repository had been synchronised with a different file owner). `bench/scripts/study-linux.sh` now passes `HOME`.
- Generated tables, charts, comparison pages and statistics were later regenerated in English from the unchanged raw records (`pnpm report:all`); the measurement records and summaries were not modified.

## Known deviations from the plans

| Study | Deviation | Effect |
|---|---|---|
| M4 Max | Native macOS covers 8 implementations (15 configurations), not 12 | Elysia, h3, ultimate-express and uWebSockets.js are measured natively only on Linux |
| M4 Max | 2 supplementary repetitions for `nestjs-express@node24-docker` (drift −5.3 %) | added by the protocol; documented |
| M4 Max | `study-state.json`: the harness record of the Docker stage was reconstructed from `logs/docker.log` and the run records (the supplementary run had overwritten the original progress record) | no effect on measurements; documented in the report |
| AMD | Docker mixed × 4 instead of the planned × 5; open model at 5,000 req/s × 1 instead of × 2 (Docker and native); load curves 4 configurations × 3 levels instead of 6 × 4 | lower precision of the affected metrics; fixed-rate AMD results are single repetitions |
| AMD | No host-level vCPU pinning (the Proxmox host was not reachable from the workstation) | SMT contention between guest vCPUs is possible and is not visible in steal |
| AMD | Host boost, governor, EPP, SMT and CPU-vulnerability mitigations left unchanged and not observable; no host temperature or frequency monitoring | frequency or thermal variation cannot be attributed directly; drift sentinels (≤ 3 %) and run-to-run CV are the indicators |
| AMD | First attempt of the supplementary stage exited because a port was briefly in use; the automatic retry succeeded | none |
| AMD | In every `environment.json` of this study one entry of `host.linux.mitigations` has an empty name: it is `spectre_v2`, whose status text contains `/`, which the parser of that time split at the wrong place. The records are kept as captured; the parser is fixed in `bench/src/harness/environment.ts` | none on measurements |
| Both | Bun builds differ between the macOS host and Linux | cross-platform Bun comparisons include a build difference |

## Reproducing

1. **Set up.** Node.js 24.22.3, pnpm 12.23.0, Bun 1.4.5 and Docker. Then:

   ```bash
   pnpm install --frozen-lockfile
   pnpm build && pnpm typecheck && pnpm test:unit
   ```

2. **Functional checks of one implementation.** Each check needs its own freshly started server: the contract tests create orders and change the application state, so an equivalence check against the same server reports mismatches.

   ```bash
   PORT=3000 node backend-express/dist/server.js & SERVER=$!
   until curl -sf http://127.0.0.1:3000/health > /dev/null; do sleep 0.2; done
   TARGET_URL=http://127.0.0.1:3000 pnpm test:contract       # 74 black-box tests
   kill $SERVER; wait $SERVER 2> /dev/null

   PORT=3000 node backend-express/dist/server.js & SERVER=$!
   until curl -sf http://127.0.0.1:3000/health > /dev/null; do sleep 0.2; done
   pnpm test:equivalence --target http://127.0.0.1:3000       # 4,038 responses vs. the golden transcript
   kill $SERVER; wait $SERVER 2> /dev/null
   ```

   All implementations at once (Docker and native, no load): `pnpm bench --plan bench/plans/amd/functional-all.json --out results/_tmp/functional` (Linux; on macOS use `bench/plans/smoke-all.json`).

3. **A single benchmark.** Either the load generator directly (`pnpm loadgen --target … --scenario mixed --connections 64 --warmup 30 --duration 30`) or one target of a plan: `pnpm bench --plan bench/plans/full-docker.json --only fastify@node24-docker --out results/_tmp/fastify`.

4. **A full study.** macOS: `node bench/src/study/run-study.ts --id <id>` (plans `bench/plans/full-*.json`). Linux: `bench/scripts/study-linux.sh start <id>` with [`bench/study-profiles/amd-ryzen.json`](../bench/study-profiles/amd-ryzen.json) — adjust the vCPU lists to your topology first. See [running-the-study.md](running-the-study.md).

5. **Regenerate every derived file from the stored raw data** and check that nothing changes:

   ```bash
   pnpm report:all     # analysis tables and charts, cross-study comparison, comparison pages, statistics
   git status          # no changes expected
   ```

## Where the data is

```
results/<study>/
  docker/ native/            main series: runs/<target>/<scenario>/rep-N.json, summary.json/.md,
                             environment.json, contract/, equivalence/, coldstart/, static/ (Docker)
  ready-check/ calibration/ sentinel/ curves/        auxiliary runs (AMD; M4 Max: ready-check only)
  diag/ diag-intervention/   diagnostic experiments (AMD): result.json summaries, GC traces (server.log), raw CPU profiles (*.cpuprofile)
  images/images.lock.json    locked image IDs (AMD)
  analysis/                  generated tables, charts, extras
  logs/ monitor.ndjson study-state.json host-notes.txt
                             (not published: harness progress files, whose records are kept in
                             study-state.json, and logs/report.log and logs/static.log, which only
                             repeat the generated summaries and docker/static/*.json)
results/comparison-m4max-vs-amd-ryzen/   cross-study tables, charts and report
results/STATISTICS.md                    unified counts
comparisons/                             focused comparison pages
```

Each run record contains the configuration, the plan parameters, the load generator's full result (latency percentiles, per-endpoint statistics, per-second series, encoded HdrHistograms), server CPU and RSS samples and, on Linux, the busy/steal/iowait share of the server, generator and remaining vCPUs.
