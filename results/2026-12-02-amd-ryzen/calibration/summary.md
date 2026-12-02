# Results: calibration

Generated 2026-12-02T06:20:57.274Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|

## health-closed-c64 — scenario `health`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node24-native | 1 | 126,417 | —% | 0.7% | 0.43 | 0.85 | 1.14 | 8.94 | 7.8 | 0.98 | 80 → 85 → 85 | 0.00% | 0.68 |
| bun-serve@bun-native | 1 | 104,351 | —% | 1.2% | 0.53 | 1.05 | 1.56 | 8.32 | 9.6 | 1.00 | 52 → 66 → 53 | 0.00% | 0.58 |
| uwebsockets@node24-docker | 1 | 104,195 | —% | 0.7% | 0.53 | 1.04 | 1.44 | 8.57 | 9.4 | 0.98 | 80 → 85 → 84 | 0.00% | 0.64 |
| bun-serve@bun-docker | 1 | 88,145 | —% | 1.5% | 0.61 | 1.24 | 2.10 | 8.08 | 11.5 | 1.01 | 52 → 59 → 52 | 0.00% | 0.54 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node24-native -0.2% / -0.2%; bun-serve@bun-native 0.1% / 0.1%; uwebsockets@node24-docker 0.1% / 0.1%; bun-serve@bun-docker -1.4% / -1.4%.

## mixed-closed-c64 — scenario `mixed`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node24-native | 1 | 28,441 | —% | 1.8% | 2.09 | 3.83 | 5.33 | 8.37 | 35.6 | 1.01 | 81 → 199 → 199 | 0.00% | 0.20 |
| bun-serve@bun-native | 1 | 27,344 | —% | 1.9% | 2.13 | 4.08 | 5.57 | 7.90 | 37.1 | 1.01 | 52 → 94 → 75 | 0.00% | 0.19 |
| uwebsockets@node24-docker | 1 | 25,455 | —% | 1.7% | 2.38 | 4.27 | 5.92 | 8.64 | 39.5 | 1.01 | 80 → 118 → 118 | 0.00% | 0.21 |
| bun-serve@bun-docker | 1 | 24,699 | —% | 2.8% | 2.40 | 4.55 | 6.40 | 9.41 | 41.1 | 1.02 | 52 → 82 → 70 | 0.00% | 0.21 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node24-native 0.3% / 0.3%; bun-serve@bun-native -0.1% / -0.1%; uwebsockets@node24-docker -0.5% / -0.5%; bun-serve@bun-docker -0.8% / -0.8%.

## Validity flags

None.
