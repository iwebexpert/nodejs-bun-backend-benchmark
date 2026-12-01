# Running the study

The full cycle is designed for one unattended night per machine (≈ 7.5 h on the Mac Studio:
≈ 6.5 h Docker + ≈ 1 h native, plus image builds). The Mac Studio and the Ryzen machine run
independently; results go to separate directories.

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

# Linux (Ryzen): adjust cpusets in the ryzen-* templates to the real topology first (lscpu -e=CPU,CORE)
pnpm bench --plan bench/plans/ryzen-full-docker.json --out results/<date>-full-docker-ryzen
pnpm bench --plan bench/plans/ryzen-full-native.json --out results/<date>-full-native-ryzen
```

If a run is interrupted, repeat the same command with `--resume`: completed contract,
equivalence, cold-start and load-run records are kept and skipped.

Each harness run writes `<out>/progress-<plan name>.json` (status, runs planned/measured/resumed/failed,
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
average and `pmset -g therm` every minute in `monitor.ndjson`. The orchestrator is macOS-specific
(caffeinate, pmset, fixed plan paths); on Linux run the harness commands above or adapt it first.

The analysis step (`node bench/src/report/analyze.ts --study results/<id>`) writes
`analysis/tables.md`, `analysis/analysis.json` and SVG charts in `analysis/charts/`.

## 3. After the night

```bash
pnpm report results/<run-id>                                   # summary.md + summary.json
pnpm metrics:static --backend all --out results/<run-id>       # LOC, dependencies, image sizes, build time
pnpm report results/<run-id>                                   # regenerate including static metrics
```

Check `summary.md` → "Validity flags" first. Flagged rows (not server-bound, generator saturated,
drift, errors, overload) must be explained or re-run before any comparison is published.

## 4. Environments are different instruments

| | macOS native (Mac Studio) | Docker Desktop (Mac Studio) | Linux (Ryzen 7 H 255) |
|---|---|---|---|
| Kernel / network path | XNU loopback; caps a single-process server at ≈ 47k req/s | Linux kernel in a VM, bridge network inside the VM | Linux kernel, bare metal (native) or containers without VM |
| CPU isolation | none (no affinity API); P/E-core placement by the scheduler | `--cpuset-cpus` on VM vCPUs (host threads, placement on P/E cores not controlled) | `taskset` / `--cpuset-cpus` on real cores; keep SMT siblings of server cores idle |
| Memory accounting | macOS RSS (includes shared pages) | cgroup + `/proc` VmRSS/VmHWM; 1 GiB limit changes V8 heap sizing | `/proc` VmRSS/VmHWM |
| Role | secondary "developer workstation" view | primary environment on the Mac | primary environment on Linux; native Linux has no loopback ceiling |

Results are compared **within** one environment only. Cross-machine comparisons are limited to
rankings and ratios, never absolute numbers.
