# Results: sentinel

Generated 2026-12-02T06:20:57.347Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|

## mixed-closed-c64 — scenario `mixed`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 3 | 24,677 | 1.8% | 2.1% | 2.40 | 4.51 | 6.37 | 9.36 | 40.9 | 1.01 | 52 → 84 → 70 | 0.00% | 0.21 |
| node-http@node24-docker | 3 | 16,644 | 1.3% | 1.7% | 3.69 | 5.71 | 7.83 | 10.65 | 60.4 | 1.01 | 88 → 132 → 130 | 0.00% | 0.17 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker -1.7% / -1.9%; node-http@node24-docker -1.3% / -2.3%.

## Validity flags

None.
