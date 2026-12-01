# Results: native

Generated 2026-12-01T06:21:53.315Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|
| bun-serve@bun-native | PASS | 74/74 | 698 ms |
| express@bun-native | PASS | 74/74 | 703 ms |
| express@node24-native | PASS | 74/74 | 704 ms |
| fastify@bun-native | PASS | 74/74 | 707 ms |
| fastify@node24-native | PASS | 74/74 | 699 ms |
| hono@bun-native | PASS | 74/74 | 695 ms |
| hono@node24-native | PASS | 74/74 | 703 ms |
| nestjs-express@bun-native | PASS | 74/74 | 698 ms |
| nestjs-express@node24-native | PASS | 74/74 | 699 ms |
| nestjs-fastify@bun-native | PASS | 74/74 | 703 ms |
| nestjs-fastify@node24-native | PASS | 74/74 | 710 ms |
| nestjs-node@bun-native | PASS | 74/74 | 694 ms |
| nestjs-node@node24-native | PASS | 74/74 | 700 ms |
| node-http@bun-native | PASS | 74/74 | 693 ms |
| node-http@node24-native | PASS | 74/74 | 696 ms |

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|
| bun-serve@bun-native | 5 | 43 / 46 ms | 34 ms | 55.8 MiB |
| express@bun-native | 5 | 78 / 82 ms | 69 ms | 69.1 MiB |
| express@node24-native | 5 | 115 / 121 ms | 90 ms | 89.3 MiB |
| fastify@bun-native | 5 | 96 / 97 ms | 83 ms | 71.5 MiB |
| fastify@node24-native | 5 | 128 / 130 ms | 101 ms | 86.8 MiB |
| hono@bun-native | 5 | 49 / 50 ms | 39 ms | 58.3 MiB |
| hono@node24-native | 5 | 102 / 103 ms | 73 ms | 86.6 MiB |
| nestjs-express@bun-native | 5 | 136 / 136 ms | 121 ms | 89.7 MiB |
| nestjs-express@node24-native | 5 | 203 / 206 ms | 177 ms | 110.0 MiB |
| nestjs-fastify@bun-native | 5 | 146 / 147 ms | 133 ms | 91.8 MiB |
| nestjs-fastify@node24-native | 5 | 220 / 220 ms | 191 ms | 112.6 MiB |
| nestjs-node@bun-native | 5 | 129 / 130 ms | 118 ms | 89.3 MiB |
| nestjs-node@node24-native | 5 | 206 / 206 ms | 179 ms | 110.3 MiB |
| node-http@bun-native | 5 | 51 / 52 ms | 41 ms | 58.9 MiB |
| node-http@node24-native | 5 | 89 / 95 ms | 65 ms | 78.0 MiB |

## mixed-closed-c64 — scenario `mixed`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-native | 3 | 32,990 | 0.4% | 0.8% | 1.81 | 3.02 | 4.01 | 4.85 | 31.0 | 1.02 | 57 → 118 → 116 | 0.00% | 0.29 |
| hono@bun-native | 3 | 30,732 | 0.6% | 0.6% | 1.96 | 3.05 | 4.25 | 5.03 | 33.4 | 1.03 | 58 → 127 → 121 | 0.00% | 0.29 |
| node-http@bun-native | 3 | 30,311 | 0.2% | 0.8% | 1.98 | 3.10 | 4.30 | 5.13 | 33.7 | 1.02 | 58 → 146 → 144 | 0.00% | 0.29 |
| fastify@bun-native | 3 | 30,007 | 0.4% | 0.9% | 2.00 | 3.13 | 4.32 | 5.18 | 34.1 | 1.02 | 72 → 168 → 165 | 0.00% | 0.29 |
| express@bun-native | 3 | 27,279 | 0.3% | 0.8% | 2.15 | 4.03 | 4.85 | 5.70 | 37.6 | 1.02 | 69 → 164 → 162 | 0.00% | 0.31 |
| nestjs-node@bun-native | 3 | 26,841 | 0.6% | 0.7% | 2.25 | 3.36 | 4.76 | 5.74 | 38.1 | 1.02 | 88 → 195 → 191 | 0.00% | 0.28 |
| fastify@node24-native | 3 | 26,054 | 0.2% | 0.8% | 2.31 | 3.50 | 5.01 | 5.97 | 38.9 | 1.01 | 87 → 211 → 208 | 0.00% | 0.25 |
| nestjs-fastify@bun-native | 3 | 25,870 | 0.4% | 0.8% | 2.33 | 3.50 | 4.92 | 5.92 | 39.6 | 1.02 | 92 → 204 → 199 | 0.00% | 0.27 |
| node-http@node24-native | 3 | 25,807 | 0.3% | 0.8% | 2.33 | 3.56 | 5.06 | 6.07 | 39.2 | 1.01 | 78 → 206 → 206 | 0.00% | 0.26 |
| nestjs-express@bun-native | 3 | 24,619 | 0.5% | 0.7% | 2.46 | 3.59 | 5.14 | 6.15 | 41.6 | 1.03 | 90 → 199 → 195 | 0.00% | 0.25 |
| nestjs-node@node24-native | 3 | 22,633 | 0.4% | 0.9% | 2.70 | 3.85 | 5.66 | 6.70 | 45.0 | 1.02 | 111 → 255 → 253 | 0.00% | 0.24 |
| nestjs-fastify@node24-native | 3 | 22,451 | 0.2% | 1.0% | 2.70 | 3.88 | 5.69 | 6.77 | 45.3 | 1.02 | 113 → 267 → 244 | 0.00% | 0.25 |
| hono@node24-native | 3 | 22,327 | 0.5% | 0.9% | 2.73 | 3.97 | 5.71 | 6.80 | 46.8 | 1.05 | 87 → 277 → 271 | 0.00% | 0.24 |
| express@node24-native | 3 | 22,254 | 0.2% | 0.9% | 2.65 | 5.00 | 5.93 | 6.81 | 45.7 | 1.02 | 90 → 222 → 217 | 0.00% | 0.27 |
| nestjs-express@node24-native | 3 | 20,262 | 0.5% | 0.8% | 3.02 | 4.13 | 6.24 | 7.29 | 50.5 | 1.02 | 111 → 256 → 241 | 0.00% | 0.24 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-native 0.2% / 0.3%; hono@bun-native -0.5% / -0.8%; node-http@bun-native -0.2% / -0.3%; fastify@bun-native -0.1% / -1.2%; express@bun-native -0.2% / -0.4%; nestjs-node@bun-native -0.3% / -1.1%; fastify@node24-native -0.6% / -0.7%; nestjs-fastify@bun-native -0.4% / -1.0%; node-http@node24-native -0.3% / -0.5%; nestjs-express@bun-native -0.4% / -0.6%; nestjs-node@node24-native 0.0% / 0.7%; nestjs-fastify@node24-native -0.2% / -0.3%; hono@node24-native 0.1% / -0.3%; express@node24-native 0.0% / 0.4%; nestjs-express@node24-native -0.4% / -0.5%.

## mixed-open-5k — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-native | 2 | 5,000 / 5,000 | 0.3% / 0.0% | 0.0% | 0.11 | 0.15 | 0.48 | 0.81 | 42.8 | 0.21 | 57 → 95 → 93 | 0.00% | 16 µs |
| express@bun-native | 2 | 5,000 / 5,000 | 0.5% / 0.3% | 0.0% | 0.11 | 0.17 | 0.53 | 0.95 | 50.0 | 0.25 | 69 → 146 → 142 | 0.00% | 16 µs |
| express@node24-native | 2 | 5,000 / 5,000 | 0.4% / 0.2% | 0.0% | 0.12 | 0.19 | 0.67 | 0.91 | 57.9 | 0.29 | 90 → 202 → 202 | 0.00% | 16 µs |
| fastify@bun-native | 2 | 5,000 / 5,000 | 0.8% / 0.4% | 0.0% | 0.11 | 0.16 | 0.52 | 0.92 | 46.0 | 0.23 | 72 → 134 → 133 | 0.00% | 16 µs |
| fastify@node24-native | 2 | 5,000 / 5,000 | 0.3% / 0.3% | 0.0% | 0.11 | 0.18 | 0.65 | 0.89 | 51.4 | 0.26 | 87 → 198 → 196 | 0.00% | 16 µs |
| hono@bun-native | 2 | 5,000 / 5,000 | 0.1% / 1.4% | 0.0% | 0.11 | 0.16 | 0.48 | 0.83 | 45.4 | 0.23 | 59 → 111 → 104 | 0.00% | 16 µs |
| hono@node24-native | 2 | 5,000 / 5,000 | 0.9% / 0.2% | 0.0% | 0.12 | 0.20 | 0.71 | 1.02 | 60.4 | 0.30 | 87 → 208 → 207 | 0.00% | 16 µs |
| nestjs-express@bun-native | 2 | 5,000 / 5,000 | 0.9% / 0.5% | 0.0% | 0.12 | 0.18 | 0.55 | 1.05 | 54.0 | 0.27 | 90 → 164 → 164 | 0.00% | 16 µs |
| nestjs-express@node24-native | 2 | 5,000 / 5,000 | 0.2% / 0.1% | 0.0% | 0.12 | 0.19 | 0.67 | 0.95 | 61.6 | 0.31 | 110 → 243 → 243 | 0.00% | 16 µs |
| nestjs-fastify@bun-native | 2 | 5,000 / 5,000 | 0.6% / 0.5% | 0.0% | 0.11 | 0.17 | 0.55 | 1.04 | 52.1 | 0.26 | 92 → 157 → 156 | 0.00% | 16 µs |
| nestjs-fastify@node24-native | 2 | 5,000 / 5,000 | 0.2% / 0.0% | 0.0% | 0.12 | 0.19 | 0.67 | 0.96 | 57.9 | 0.29 | 113 → 221 → 220 | 0.00% | 16 µs |
| nestjs-node@bun-native | 2 | 5,000 / 5,000 | 0.9% / 0.8% | 0.0% | 0.11 | 0.17 | 0.54 | 1.03 | 50.2 | 0.25 | 91 → 165 → 161 | 0.00% | 16 µs |
| nestjs-node@node24-native | 2 | 5,000 / 5,000 | 0.6% / 0.2% | 0.0% | 0.12 | 0.19 | 0.67 | 0.92 | 57.4 | 0.29 | 111 → 233 → 225 | 0.00% | 16 µs |
| node-http@bun-native | 2 | 5,000 / 5,000 | 0.6% / 0.3% | 0.0% | 0.11 | 0.16 | 0.51 | 0.88 | 45.8 | 0.23 | 59 → 117 → 115 | 0.00% | 16 µs |
| node-http@node24-native | 2 | 5,000 / 5,000 | 0.3% / 0.6% | 0.0% | 0.11 | 0.18 | 0.66 | 0.87 | 51.2 | 0.26 | 78 → 191 → 191 | 0.00% | 16 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-native 0.0% / 0.0%; express@bun-native 0.0% / 0.0%; express@node24-native 0.0% / 0.0%; fastify@bun-native 0.0% / 0.0%; fastify@node24-native 0.0% / 0.0%; hono@bun-native 0.0% / 0.0%; hono@node24-native 0.0% / 0.0%; nestjs-express@bun-native 0.0% / 0.0%; nestjs-express@node24-native 0.0% / 0.0%; nestjs-fastify@bun-native 0.0% / 0.0%; nestjs-fastify@node24-native 0.0% / 0.0%; nestjs-node@bun-native 0.0% / 0.0%; nestjs-node@node24-native 0.0% / 0.0%; node-http@bun-native 0.0% / 0.0%; node-http@node24-native 0.0% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-native 0.00%; express@bun-native 0.00%; express@node24-native 0.00%; fastify@bun-native 0.00%; fastify@node24-native 0.00%; hono@bun-native 0.00%; hono@node24-native 0.00%; nestjs-express@bun-native 0.00%; nestjs-express@node24-native 0.00%; nestjs-fastify@bun-native 0.00%; nestjs-fastify@node24-native 0.00%; nestjs-node@bun-native 0.00%; nestjs-node@node24-native 0.00%; node-http@bun-native 0.00%; node-http@node24-native 0.00%.

## orders-write-closed-c64 — scenario `orders-write`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-native | 1 | 39,581 | —% | 0.4% | 1.51 | 2.69 | 3.23 | 3.91 | 26.5 | 1.05 | 57 → 102 → 102 | 0.00% | 0.36 |
| node-http@bun-native | 1 | 35,877 | —% | 0.8% | 1.68 | 2.58 | 3.52 | 4.25 | 29.2 | 1.05 | 59 → 133 → 133 | 0.00% | 0.32 |
| hono@bun-native | 1 | 35,588 | —% | 0.4% | 1.70 | 2.55 | 3.58 | 4.26 | 29.5 | 1.05 | 59 → 114 → 114 | 0.00% | 0.31 |
| fastify@bun-native | 1 | 35,285 | —% | 0.7% | 1.71 | 2.71 | 3.54 | 4.43 | 29.5 | 1.04 | 71 → 158 → 158 | 0.00% | 0.33 |
| express@bun-native | 1 | 30,766 | —% | 1.1% | 1.98 | 2.92 | 4.11 | 4.94 | 34.0 | 1.04 | 69 → 160 → 160 | 0.00% | 0.29 |
| nestjs-node@bun-native | 1 | 30,102 | —% | 0.6% | 2.02 | 2.98 | 4.16 | 5.03 | 34.7 | 1.04 | 89 → 210 → 210 | 0.00% | 0.28 |
| fastify@node24-native | 1 | 29,530 | —% | 0.6% | 2.08 | 2.88 | 4.21 | 4.60 | 35.5 | 1.05 | 88 → 247 → 247 | 0.00% | 0.28 |
| node-http@node24-native | 1 | 29,413 | —% | 0.4% | 2.10 | 2.72 | 4.23 | 4.68 | 35.1 | 1.03 | 78 → 215 → 215 | 0.00% | 0.28 |
| nestjs-fastify@bun-native | 1 | 29,199 | —% | 0.5% | 2.09 | 3.12 | 4.28 | 5.27 | 35.7 | 1.04 | 91 → 205 → 205 | 0.00% | 0.28 |
| nestjs-express@bun-native | 1 | 26,980 | —% | 0.8% | 2.25 | 3.31 | 4.61 | 5.61 | 38.7 | 1.05 | 90 → 201 → 201 | 0.00% | 0.27 |
| nestjs-node@node24-native | 1 | 23,489 | —% | 0.6% | 2.63 | 3.30 | 5.31 | 5.89 | 45.3 | 1.06 | 110 → 280 → 279 | 0.00% | 0.26 |
| express@node24-native | 1 | 23,223 | —% | 0.8% | 2.67 | 3.33 | 5.40 | 5.82 | 44.9 | 1.04 | 90 → 238 → 237 | 0.00% | 0.27 |
| nestjs-fastify@node24-native | 1 | 23,216 | —% | 0.9% | 2.66 | 3.35 | 5.38 | 5.98 | 45.7 | 1.06 | 113 → 283 → 283 | 0.00% | 0.27 |
| nestjs-express@node24-native | 1 | 20,720 | —% | 0.7% | 2.99 | 3.61 | 6.00 | 6.58 | 51.4 | 1.07 | 110 → 283 → 283 | 0.00% | 0.26 |
| hono@node24-native | 1 | 19,574 | —% | 0.7% | 3.08 | 4.73 | 6.25 | 8.23 | 57.9 | 1.13 | 87 → 338 → 337 | 0.00% | 0.25 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-native -0.1% / -0.1%; node-http@bun-native -0.7% / -0.7%; hono@bun-native -0.4% / -0.4%; fastify@bun-native 0.9% / 0.9%; express@bun-native -1.6% / -1.6%; nestjs-node@bun-native -0.0% / -0.0%; fastify@node24-native -0.6% / -0.6%; node-http@node24-native 0.2% / 0.2%; nestjs-fastify@bun-native 0.4% / 0.4%; nestjs-express@bun-native -0.4% / -0.4%; nestjs-node@node24-native 0.2% / 0.2%; express@node24-native -0.7% / -0.7%; nestjs-fastify@node24-native 0.6% / 0.6%; nestjs-express@node24-native -0.4% / -0.4%; hono@node24-native -0.4% / -0.4%.

## Validity flags

None.

## Response equivalence (golden transcript)

| Target | Result | Identical responses | Serialisation-only byte differences |
|---|---|---|---|
| bun-serve@bun-native | PASS | 4038/4038 | 0 |
| express@bun-native | PASS | 4038/4038 | 0 |
| express@node24-native | PASS | 4038/4038 | 0 |
| fastify@bun-native | PASS | 4038/4038 | 0 |
| fastify@node24-native | PASS | 4038/4038 | 0 |
| hono@bun-native | PASS | 4038/4038 | 0 |
| hono@node24-native | PASS | 4038/4038 | 0 |
| nestjs-express@bun-native | PASS | 4038/4038 | 0 |
| nestjs-express@node24-native | PASS | 4038/4038 | 0 |
| nestjs-fastify@bun-native | PASS | 4038/4038 | 0 |
| nestjs-fastify@node24-native | PASS | 4038/4038 | 0 |
| nestjs-node@bun-native | PASS | 4038/4038 | 0 |
| nestjs-node@node24-native | PASS | 4038/4038 | 0 |
| node-http@bun-native | PASS | 4038/4038 | 0 |
| node-http@node24-native | PASS | 4038/4038 | 0 |
