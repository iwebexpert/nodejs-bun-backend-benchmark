# Running the study

The full cycle is designed for one unattended night per machine (≈ 7 h on the Mac Studio; ≈ 11 h planned
on the AMD Ryzen VM with a larger matrix). The machines run independently; results go to separate
directories.

## 1. Before the night

```bash
pnpm install --frozen-lockfile
pnpm build && pnpm typecheck && pnpm test:unit
pnpm bench --plan bench/plans/smoke-all.json --out results/<date>-smoke-<host>   # ≈ 25 min, all 42 targets
```

The smoke run must end with every target `PASS` for contract and equivalence and an empty
"Validity flags" section apart from expected warm-up drift in 4-second runs.

Machine hygiene (the harness records, but cannot enforce, these):

- stop unrelated containers (`docker ps`) and heavy applications; keep the machine on mains power;
  disable sleep for the night (`caffeinate -dims` on macOS, or the energy settings);
- keep Docker Desktop resources fixed (14 vCPU / 7.7 GB on the Mac Studio); do not change cpusets between runs;
- do not use the machine during the run.

## 2. The night

```bash
# macOS (Mac Studio): primary Docker study, then the reduced native study
pnpm bench --plan bench/plans/full-docker.json --out results/<date>-full-docker-m4max
pnpm bench --plan bench/plans/full-native.json --out results/<date>-full-native-m4max

# Linux (AMD Ryzen VM): plans in bench/plans/amd/ — normally driven by the orchestrator (below)
pnpm bench --plan bench/plans/amd/full-docker.json --out results/<id>/docker
pnpm bench --plan bench/plans/amd/full-native.json --out results/<id>/native
```

If a run is interrupted, repeat the same command with `--resume`: completed contract,
equivalence, cold-start and load-run records are kept and skipped.

Each harness run writes `<out>/progress-<plan name>.json` (local operational state, not published with a study; the orchestrator keeps the same record in `study-state.json`: status, runs planned/measured/resumed/failed,
excluded targets, current run, resume command). The file is per plan, so a supplementary plan written into
the same `--out` directory does not overwrite the main plan's record.

### Unattended mode (macOS, Mac Studio)

```bash
node bench/src/study/run-study.ts --id <date>-m4max --budget-hours 8.5
```

One process runs every stage: preflight (waits for a settled host) → build → ready-check → docker
(`full-docker.json`) → native (`full-native.json`) → supplement (two extra repetitions for mixed-closed
groups with CV above 5 % in Docker / 3 % natively, drift or errors, only if the budget allows) → static
metrics → report. State lives in `results/<id>/study-state.json`; restarting the same command skips
completed stages and resumes the harness. It keeps the Mac awake with `caffeinate -w <pid>` and records load
average and `pmset -g therm` every minute in `monitor.ndjson`.

### Unattended mode (Linux, AMD Ryzen VM)

```bash
bench/scripts/study-linux.sh start  <id>    # transient systemd unit "nbb-study": survives SSH disconnects
bench/scripts/study-linux.sh status <id>    # stages, harness progress, issues, last monitor sample
bench/scripts/study-linux.sh log    <id>    # follow logs/orchestrator.log
bench/scripts/study-linux.sh stop           # graceful: SIGTERM → the harness removes its containers/processes
bench/scripts/study-linux.sh start  <id>    # resume: completed stages and run records are kept
```

The profile [bench/study-profiles/amd-ryzen.json](../bench/study-profiles/amd-ryzen.json) defines the stages:
preflight (fail closed: load, hypervisor steal in 3 consecutive probes, memory, foreign containers, free disk — otherwise the study does not start) → build → **images** (all 33 images built once,
attestations disabled, base images pinned by digest from [docker/base-images.json](../docker/base-images.json);
IDs written to `images/images.lock.json` and verified before every later stage) → ready-check (gate) →
calibration (generator headroom) → drift sentinel → Docker series → sentinel → native series → supplementary
repetitions → load curves → diagnostics ([bench/src/diag/run-diag.ts](../bench/src/diag/run-diag.ts): CPU
profiles, GC traces, heap configuration — never mixed into the main tables) → sentinel → static metrics →
report. Optional stages declare a minimum remaining budget and are skipped rather than overrunning the
deadline. The orchestrator pins itself and every helper it spawns to the housekeeping vCPUs; every run
records busy/steal/iowait of the server, generator and remaining vCPUs (`hostCpu`). Interference policy: a quiet
gate before every run, runs with > 3 % steal on benchmark vCPUs are not recorded (kept under `disturbed/`) and
re-measured, persistent interference stops the harness (exit 75) and the orchestrator resumes once the host is
quiet; the 12 h deadline is never exceeded (see [amd-study-plan.md](amd-study-plan.md#interference-policy-fail-closed)).
Summaries flag 1–3 % steal and busy housekeeping vCPUs; `monitor.ndjson` adds per-minute steal, memory and disk.

Synchronise the source to the VM with `bench/scripts/sync-to-vm.sh` (dry run first, then `--apply`): it never
sends or deletes `.private/`, `results/`, dependencies, build output, profiles or secrets.
A short end-to-end self-test of the same machinery: `bench/scripts/study-linux.sh start selftest-<n>
bench/study-profiles/linux-selftest.json`.

The analysis step (`node bench/src/report/analyze.ts --study results/<id>`) writes
`analysis/tables.md`, `analysis/analysis.json` and SVG charts in `analysis/charts/`.

## 3. After the night

```bash
pnpm report results/<run-id>                                   # summary.md + summary.json
pnpm metrics:static --backend all --out results/<run-id>       # LOC, dependencies, image sizes, build time
pnpm report results/<run-id>                                   # regenerate including static metrics
```

Derived analysis for the published studies (deterministic, regenerated from the stored raw records):

```bash
pnpm report:analysis     # results/<study>/analysis/tables.md, analysis.json, charts/ (bench/src/report/analyze.ts)
pnpm report:comparison   # AMD extras + cross-study tables and charts (bench/src/report/compare.ts)
pnpm report:pages        # comparisons/*.md and their charts (bench/src/report/pages.ts)
pnpm report:stats        # results/STATISTICS.md, results/statistics.json (bench/src/report/study-stats.ts)
pnpm report:all          # all of the above
```

Check `summary.md` → "Validity flags" first. Flagged rows (not server-bound, generator saturated,
drift, errors, overload) must be explained or re-run before any comparison is published.

## 4. Environments are different instruments

| | macOS native (Mac Studio) | Docker Desktop (Mac Studio) | Linux guest on Proxmox (AMD Ryzen 7 H 255) |
|---|---|---|---|
| Kernel / network path | XNU loopback; a trivial single-process server reached ≈ 47k req/s in the pilot's calibration (observed limit of that setup) | Linux kernel in a VM, bridge network inside the VM | Linux kernel in a KVM guest: loopback (native) or Docker bridge (containers, no extra VM layer) |
| CPU isolation | none (no affinity API); P/E-core placement by the scheduler | `--cpuset-cpus` on VM vCPUs (host threads, placement on P/E cores not controlled) | `taskset` / `--cpuset-cpus` on guest vCPUs; vCPU threads float over 8 cores / 16 SMT threads of the host unless pinned in Proxmox; interference measured as steal |
| Memory accounting | macOS RSS (includes shared pages) | cgroup + `/proc` VmRSS/VmHWM; 1 GiB limit changes V8 heap sizing | cgroup + `/proc` (Docker), `/proc` (native, no memory limit) |
| Role | secondary "developer workstation" view | primary environment on the Mac | primary (Docker) and full native matrix (21 targets) on Linux |

Results are compared **within** one environment only. Cross-machine comparisons are limited to
rankings and ratios, never absolute numbers.
