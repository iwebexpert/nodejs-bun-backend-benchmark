# Results: ready-check

Generated 2026-11-30T23:26:17.504Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|
| bun-serve@bun-docker | PASS | 74/74 | 735 ms |
| express@node24-docker | PASS | 74/74 | 761 ms |
| fastify@node24-native | PASS | 74/74 | 701 ms |
| nestjs-node@bun-native | PASS | 74/74 | 705 ms |
| uwebsockets@node26-docker | PASS | 74/74 | 726 ms |

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 98 / 98 ms | 37 ms | 54.1 MiB |
| express@node24-docker | 1 | 151 / 151 ms | 88 ms | 95.6 MiB |
| fastify@node24-native | 1 | 122 / 122 ms | 99 ms | 87.1 MiB |
| nestjs-node@bun-native | 1 | 121 / 121 ms | 113 ms | 90.5 MiB |
| uwebsockets@node26-docker | 1 | 115 / 115 ms | 52 ms | 78.6 MiB |

## mixed-closed-c64 — scenario `mixed`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 50,852 | —% | 4.6% | 1.14 | 2.18 | 3.18 | 4.55 | 19.9 | 1.01 | 55 → 89 → 73 | 0.00% | 0.22 |
| uwebsockets@node26-docker | 1 | 46,192 | —% | 0.9% | 1.28 | 2.40 | 3.29 | 4.70 | 22.1 | 1.02 | 81 → 103 → 103 | 0.00% | 0.21 |
| nestjs-node@bun-native | 1 | 26,008 | —% | 0.8% | 2.31 | 3.62 | 5.00 | 6.10 | 40.4 | 1.05 | 90 → 168 → 168 | 0.00% | 0.26 |
| express@node24-docker | 1 | 25,749 | —% | 2.0% | 2.32 | 4.30 | 5.32 | 6.83 | 40.0 | 1.03 | 94 → 143 → 143 | 0.00% | 0.18 |
| fastify@node24-native | 1 | 25,655 | —% | 1.5% | 2.34 | 3.58 | 5.09 | 6.16 | 40.2 | 1.03 | 87 → 156 → 156 | 0.00% | 0.26 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker —% / 0.0%; uwebsockets@node26-docker —% / 0.0%; nestjs-node@bun-native —% / 0.0%; express@node24-docker —% / 0.0%; fastify@node24-native —% / 0.0%.

## mixed-open-5k — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.06 | 0.14 | 0.50 | 0.97 | 41.5 | 0.21 | 53 → 76 → 70 | 0.00% | 10 µs |
| express@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.07 | 0.21 | 0.77 | 1.19 | 59.0 | 0.29 | 95 → 123 → 123 | 0.00% | 6 µs |
| fastify@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.23 | 0.73 | 0.92 | 60.0 | 0.30 | 87 → 115 → 115 | 0.00% | 17 µs |
| nestjs-node@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.19 | 0.56 | 1.00 | 60.5 | 0.30 | 90 → 138 → 138 | 0.00% | 17 µs |
| uwebsockets@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.06 | 0.16 | 0.76 | 1.00 | 40.0 | 0.20 | 81 → 96 → 94 | 0.00% | 10 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker —% / 0.0%; express@node24-docker —% / 0.0%; fastify@node24-native —% / 0.0%; nestjs-node@bun-native —% / 0.0%; uwebsockets@node26-docker —% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-docker 0.00%; express@node24-docker 0.00%; fastify@node24-native 0.00%; nestjs-node@bun-native 0.00%; uwebsockets@node26-docker 0.00%.

## Validity flags

None.

## Response equivalence (golden transcript)

| Target | Result | Identical responses | Serialisation-only byte differences |
|---|---|---|---|
| bun-serve@bun-docker | PASS | 4038/4038 | 0 |
| express@node24-docker | PASS | 4038/4038 | 0 |
| fastify@node24-native | PASS | 4038/4038 | 0 |
| nestjs-node@bun-native | PASS | 4038/4038 | 0 |
| uwebsockets@node26-docker | PASS | 4038/4038 | 0 |
