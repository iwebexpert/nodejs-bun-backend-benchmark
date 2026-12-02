# Results: ready-check

Generated 2026-12-02T06:20:57.201Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|
| bun-serve@bun-docker | PASS | 74/74 | 981 ms |
| elysia@node24-native | PASS | 74/74 | 954 ms |
| express@node24-docker | PASS | 74/74 | 969 ms |
| h3@bun-native | PASS | 74/74 | 966 ms |
| nestjs-node@bun-native | PASS | 74/74 | 965 ms |
| ultimate-express@node24-native | PASS | 74/74 | 964 ms |
| uwebsockets@node26-docker | PASS | 74/74 | 957 ms |

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 197 / 197 ms | 51 ms | 51.7 MiB |
| elysia@node24-native | 1 | 197 / 197 ms | 184 ms | 99.5 MiB |
| express@node24-docker | 1 | 319 / 319 ms | 156 ms | 96.6 MiB |
| h3@bun-native | 1 | 65 / 65 ms | 57 ms | 54.4 MiB |
| nestjs-node@bun-native | 1 | 201 / 201 ms | 182 ms | 83.7 MiB |
| ultimate-express@node24-native | 1 | 143 / 143 ms | 136 ms | 104.4 MiB |
| uwebsockets@node26-docker | 1 | 243 / 243 ms | 87 ms | 79.0 MiB |

## mixed-closed-c64 — scenario `mixed`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 24,273 | —% | 2.8% | 2.42 | 4.71 | 6.71 | 10.21 | 42.2 | 1.02 | 52 → 84 → 69 | 0.00% | 0.22 |
| uwebsockets@node26-docker | 1 | 24,226 | —% | 2.8% | 2.45 | 4.53 | 6.54 | 9.66 | 42.2 | 1.02 | 79 → 101 → 101 | 0.00% | 0.22 |
| h3@bun-native | 1 | 19,302 | —% | 2.3% | 3.19 | 5.01 | 7.18 | 10.09 | 54.3 | 1.05 | 55 → 92 → 74 | 0.00% | 0.17 |
| nestjs-node@bun-native | 1 | 16,710 | —% | 2.8% | 3.63 | 5.81 | 7.95 | 11.05 | 63.2 | 1.06 | 83 → 154 → 133 | 0.00% | 0.17 |
| ultimate-express@node24-native | 1 | 15,557 | —% | 5.2% | 3.67 | 7.26 | 14.04 | 16.69 | 70.7 | 1.10 | 104 → 270 → 270 | 0.00% | 0.16 |
| elysia@node24-native | 1 | 13,542 | —% | 5.4% | 4.47 | 7.05 | 9.38 | 12.41 | 77.9 | 1.05 | 99 → 220 → 220 | 0.00% | 0.16 |
| express@node24-docker | 1 | 12,222 | —% | 3.8% | 4.82 | 8.93 | 11.10 | 14.04 | 84.4 | 1.03 | 97 → 136 → 135 | 0.00% | 0.17 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker —% / 0.0%; uwebsockets@node26-docker —% / 0.0%; h3@bun-native —% / 0.0%; nestjs-node@bun-native —% / 0.0%; ultimate-express@node24-native —% / 0.0%; elysia@node24-native —% / 0.0%; express@node24-docker —% / 0.0%.

## mixed-open-5k — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.10 | 0.79 | 1.45 | 3.46 | 71.6 | 0.36 | 52 → 77 → 68 | 0.00% | 43 µs |
| elysia@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 1.13 | 1.91 | 5.25 | 106.8 | 0.53 | 100 → 162 → 161 | 0.00% | 49 µs |
| express@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.14 | 0.97 | 1.73 | 4.11 | 112.5 | 0.56 | 96 → 128 → 128 | 0.00% | 52 µs |
| h3@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.76 | 1.27 | 2.69 | 87.6 | 0.44 | 55 → 77 → 69 | 0.00% | 36 µs |
| nestjs-node@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.91 | 1.43 | 3.02 | 101.6 | 0.51 | 83 → 122 → 109 | 0.00% | 49 µs |
| ultimate-express@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 1.95 | 9.96 | 14.29 | 103.5 | 0.52 | 106 → 270 → 270 | 0.00% | 55 µs |
| uwebsockets@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 1.04 | 1.76 | 3.83 | 74.8 | 0.37 | 81 → 96 → 95 | 0.00% | 45 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker —% / 0.0%; elysia@node24-native —% / 0.0%; express@node24-docker —% / 0.0%; h3@bun-native —% / 0.0%; nestjs-node@bun-native —% / 0.0%; ultimate-express@node24-native —% / 0.0%; uwebsockets@node26-docker —% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-docker 0.00%; elysia@node24-native 0.00%; express@node24-docker 0.00%; h3@bun-native 0.00%; nestjs-node@bun-native 0.00%; ultimate-express@node24-native 0.30%; uwebsockets@node26-docker 0.00%.

## Validity flags

None.

## Response equivalence (golden transcript)

| Target | Result | Identical responses | Serialisation-only byte differences |
|---|---|---|---|
| bun-serve@bun-docker | PASS | 4038/4038 | 0 |
| elysia@node24-native | PASS | 4038/4038 | 0 |
| express@node24-docker | PASS | 4038/4038 | 0 |
| h3@bun-native | PASS | 4038/4038 | 0 |
| nestjs-node@bun-native | PASS | 4038/4038 | 0 |
| ultimate-express@node24-native | PASS | 4038/4038 | 0 |
| uwebsockets@node26-docker | PASS | 4038/4038 | 0 |
