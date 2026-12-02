# Results: native

Generated 2026-12-02T06:20:57.122Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|
| bun-serve@bun-native | PASS | 74/74 | 954 ms |
| elysia@bun-native | PASS | 74/74 | 972 ms |
| elysia@node24-native | PASS | 74/74 | 970 ms |
| express@bun-native | PASS | 74/74 | 975 ms |
| express@node24-native | PASS | 74/74 | 964 ms |
| fastify@bun-native | PASS | 74/74 | 982 ms |
| fastify@node24-native | PASS | 74/74 | 969 ms |
| h3@bun-native | PASS | 74/74 | 961 ms |
| h3@node24-native | PASS | 74/74 | 964 ms |
| hono@bun-native | PASS | 74/74 | 957 ms |
| hono@node24-native | PASS | 74/74 | 960 ms |
| nestjs-express@bun-native | PASS | 74/74 | 997 ms |
| nestjs-express@node24-native | PASS | 74/74 | 962 ms |
| nestjs-fastify@bun-native | PASS | 74/74 | 1001 ms |
| nestjs-fastify@node24-native | PASS | 74/74 | 975 ms |
| nestjs-node@bun-native | PASS | 74/74 | 967 ms |
| nestjs-node@node24-native | PASS | 74/74 | 964 ms |
| node-http@bun-native | PASS | 74/74 | 953 ms |
| node-http@node24-native | PASS | 74/74 | 955 ms |
| ultimate-express@node24-native | PASS | 74/74 | 943 ms |
| uwebsockets@node24-native | PASS | 74/74 | 965 ms |

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|
| bun-serve@bun-native | 5 | 57 / 61 ms | 49 ms | 52.3 MiB |
| elysia@bun-native | 5 | 86 / 93 ms | 74 ms | 59.6 MiB |
| elysia@node24-native | 5 | 200 / 203 ms | 186 ms | 99.8 MiB |
| express@bun-native | 5 | 111 / 117 ms | 99 ms | 64.5 MiB |
| express@node24-native | 5 | 159 / 167 ms | 148 ms | 96.6 MiB |
| fastify@bun-native | 5 | 155 / 156 ms | 141 ms | 68.0 MiB |
| fastify@node24-native | 5 | 176 / 179 ms | 166 ms | 95.9 MiB |
| h3@bun-native | 5 | 64 / 67 ms | 55 ms | 54.7 MiB |
| h3@node24-native | 5 | 131 / 134 ms | 117 ms | 89.8 MiB |
| hono@bun-native | 5 | 58 / 61 ms | 49 ms | 53.4 MiB |
| hono@node24-native | 5 | 135 / 135 ms | 121 ms | 93.0 MiB |
| nestjs-express@bun-native | 5 | 203 / 206 ms | 185 ms | 83.4 MiB |
| nestjs-express@node24-native | 5 | 323 / 328 ms | 310 ms | 114.2 MiB |
| nestjs-fastify@bun-native | 5 | 247 / 250 ms | 231 ms | 85.8 MiB |
| nestjs-fastify@node24-native | 5 | 344 / 347 ms | 331 ms | 121.5 MiB |
| nestjs-node@bun-native | 5 | 203 / 208 ms | 186 ms | 83.4 MiB |
| nestjs-node@node24-native | 5 | 324 / 326 ms | 313 ms | 120.6 MiB |
| node-http@bun-native | 5 | 64 / 66 ms | 54 ms | 55.2 MiB |
| node-http@node24-native | 5 | 118 / 123 ms | 104 ms | 88.1 MiB |
| ultimate-express@node24-native | 5 | 144 / 153 ms | 133 ms | 104.1 MiB |
| uwebsockets@node24-native | 5 | 95 / 100 ms | 88 ms | 81.5 MiB |

## health-closed-c64 — scenario `health`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node24-native | 1 | 125,302 | —% | 0.7% | 0.43 | 0.86 | 1.22 | 8.71 | 7.8 | 0.98 | 82 → 84 → 84 | 0.00% | 0.68 |
| bun-serve@bun-native | 1 | 106,371 | —% | 0.5% | 0.52 | 1.02 | 1.53 | 8.25 | 9.4 | 1.00 | 52 → 67 → 52 | 0.00% | 0.60 |
| elysia@bun-native | 1 | 97,385 | —% | 1.2% | 0.57 | 1.13 | 1.61 | 8.23 | 10.3 | 1.00 | 60 → 78 → 60 | 0.00% | 0.53 |
| hono@bun-native | 1 | 91,398 | —% | 1.2% | 0.60 | 1.20 | 1.78 | 8.29 | 11.0 | 1.00 | 54 → 69 → 55 | 0.00% | 0.51 |
| h3@bun-native | 1 | 89,025 | —% | 0.5% | 0.64 | 1.24 | 1.67 | 7.79 | 11.3 | 1.00 | 55 → 74 → 56 | 0.00% | 0.47 |
| ultimate-express@node24-native | 1 | 85,798 | —% | 1.2% | 0.64 | 1.28 | 2.29 | 8.33 | 11.8 | 1.02 | 103 → 266 → 265 | 0.00% | 0.50 |
| fastify@bun-native | 1 | 83,366 | —% | 1.4% | 0.67 | 1.30 | 2.04 | 8.67 | 12.0 | 1.00 | 68 → 111 → 85 | 0.00% | 0.51 |
| node-http@bun-native | 1 | 83,358 | —% | 0.8% | 0.67 | 1.30 | 2.04 | 8.33 | 11.9 | 1.00 | 55 → 87 → 65 | 0.00% | 0.50 |
| fastify@node24-native | 1 | 77,133 | —% | 0.5% | 0.73 | 1.43 | 2.19 | 8.50 | 12.9 | 1.00 | 96 → 125 → 125 | 0.00% | 0.47 |
| node-http@node24-native | 1 | 74,316 | —% | 0.5% | 0.76 | 1.48 | 2.15 | 8.56 | 13.4 | 1.00 | 88 → 119 → 119 | 0.00% | 0.44 |
| express@bun-native | 1 | 69,745 | —% | 1.3% | 0.81 | 1.56 | 2.48 | 8.69 | 14.3 | 1.00 | 64 → 104 → 73 | 0.00% | 0.43 |
| nestjs-node@bun-native | 1 | 68,366 | —% | 1.1% | 0.82 | 1.59 | 2.56 | 8.65 | 14.6 | 1.00 | 83 → 133 → 102 | 0.00% | 0.42 |
| h3@node24-native | 1 | 64,271 | —% | 1.4% | 0.89 | 1.71 | 2.65 | 8.44 | 15.6 | 1.00 | 89 → 127 → 127 | 0.00% | 0.39 |
| elysia@node24-native | 1 | 63,308 | —% | 1.4% | 0.91 | 1.74 | 2.63 | 8.40 | 15.8 | 1.00 | 100 → 126 → 126 | 0.00% | 0.39 |
| nestjs-fastify@bun-native | 1 | 60,790 | —% | 1.4% | 0.95 | 1.82 | 2.40 | 7.94 | 16.5 | 1.00 | 86 → 135 → 101 | 0.00% | 0.36 |
| hono@node24-native | 1 | 60,578 | —% | 1.0% | 0.95 | 1.81 | 2.70 | 8.31 | 16.5 | 1.00 | 93 → 124 → 124 | 0.00% | 0.36 |
| nestjs-node@node24-native | 1 | 58,120 | —% | 0.9% | 0.99 | 1.87 | 2.69 | 8.30 | 17.2 | 1.00 | 119 → 171 → 171 | 0.00% | 0.35 |
| express@node24-native | 1 | 55,161 | —% | 1.0% | 1.07 | 1.85 | 2.39 | 7.81 | 18.2 | 1.00 | 97 → 124 → 123 | 0.00% | 0.32 |
| nestjs-express@bun-native | 1 | 53,148 | —% | 1.3% | 1.08 | 2.01 | 3.03 | 8.12 | 18.9 | 1.00 | 83 → 134 → 105 | 0.00% | 0.33 |
| nestjs-fastify@node24-native | 1 | 52,564 | —% | 0.6% | 1.10 | 2.03 | 3.07 | 8.26 | 19.0 | 1.00 | 123 → 183 → 183 | 0.00% | 0.31 |
| nestjs-express@node24-native | 1 | 41,148 | —% | 1.1% | 1.47 | 1.99 | 3.09 | 7.84 | 24.5 | 1.01 | 115 → 191 → 191 | 0.00% | 0.25 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node24-native 0.3% / 0.3%; bun-serve@bun-native 0.1% / 0.1%; elysia@bun-native -2.3% / -2.3%; hono@bun-native 0.3% / 0.3%; h3@bun-native -0.5% / -0.5%; ultimate-express@node24-native 0.3% / 0.3%; fastify@bun-native 2.3% / 2.3%; node-http@bun-native 0.7% / 0.7%; fastify@node24-native -0.6% / -0.6%; node-http@node24-native 0.1% / 0.1%; express@bun-native -1.4% / -1.4%; nestjs-node@bun-native -0.9% / -0.9%; h3@node24-native -0.4% / -0.4%; elysia@node24-native -0.3% / -0.3%; nestjs-fastify@bun-native -2.2% / -2.2%; hono@node24-native -0.5% / -0.5%; nestjs-node@node24-native -0.9% / -0.9%; express@node24-native -0.0% / -0.0%; nestjs-express@bun-native -0.1% / -0.1%; nestjs-fastify@node24-native 0.3% / 0.3%; nestjs-express@node24-native -0.8% / -0.8%.

## mixed-closed-c64 — scenario `mixed`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node24-native | 3 | 28,357 | 0.7% | 1.6% | 2.05 | 3.84 | 5.32 | 8.09 | 35.6 | 1.01 | 81 → 204 → 202 | 0.00% | 0.20 |
| bun-serve@bun-native | 3 | 26,366 | 2.1% | 2.0% | 2.22 | 4.24 | 5.72 | 8.22 | 38.2 | 1.01 | 52 → 98 → 74 | 0.00% | 0.19 |
| elysia@bun-native | 3 | 26,060 | 1.4% | 2.0% | 2.27 | 4.19 | 5.76 | 8.45 | 38.6 | 1.01 | 59 → 111 → 81 | 0.00% | 0.19 |
| hono@bun-native | 3 | 23,522 | 2.2% | 1.7% | 2.54 | 4.43 | 6.11 | 8.81 | 43.0 | 1.01 | 54 → 114 → 76 | 0.00% | 0.18 |
| node-http@bun-native | 3 | 22,783 | 1.3% | 1.7% | 2.63 | 4.67 | 6.38 | 9.18 | 44.1 | 1.01 | 56 → 130 → 92 | 0.00% | 0.18 |
| fastify@bun-native | 3 | 22,302 | 2.1% | 1.7% | 2.70 | 4.68 | 6.47 | 9.38 | 45.1 | 1.01 | 68 → 148 → 107 | 0.00% | 0.18 |
| h3@bun-native | 3 | 19,709 | 0.9% | 1.4% | 3.13 | 4.90 | 6.77 | 9.19 | 51.3 | 1.01 | 55 → 94 → 72 | 0.00% | 0.16 |
| fastify@node24-native | 3 | 18,943 | 1.6% | 1.5% | 3.21 | 4.98 | 6.94 | 9.51 | 53.5 | 1.01 | 96 → 231 → 225 | 0.00% | 0.16 |
| node-http@node24-native | 3 | 18,911 | 0.5% | 1.5% | 3.24 | 5.01 | 6.97 | 9.34 | 53.5 | 1.01 | 88 → 218 → 217 | 0.00% | 0.16 |
| express@bun-native | 3 | 17,572 | 0.9% | 2.1% | 3.43 | 6.27 | 8.05 | 10.53 | 57.3 | 1.01 | 64 → 143 → 115 | 0.00% | 0.17 |
| nestjs-node@bun-native | 3 | 16,962 | 1.8% | 1.7% | 3.60 | 5.69 | 7.64 | 10.17 | 59.5 | 1.01 | 83 → 188 → 136 | 0.00% | 0.15 |
| ultimate-express@node24-native | 3 | 16,431 | 2.5% | 1.8% | 3.50 | 6.44 | 14.44 | 17.05 | 66.0 | 1.08 | 104 → 299 → 296 | 0.00% | 0.15 |
| nestjs-fastify@bun-native | 3 | 15,937 | 0.5% | 2.2% | 3.82 | 6.00 | 7.92 | 10.73 | 63.3 | 1.01 | 86 → 181 → 133 | 0.00% | 0.15 |
| elysia@node24-native | 3 | 14,608 | 0.5% | 1.2% | 4.17 | 6.18 | 8.54 | 10.89 | 70.0 | 1.02 | 99 → 232 → 232 | 0.00% | 0.14 |
| nestjs-express@bun-native | 3 | 14,294 | 1.4% | 1.5% | 4.31 | 6.46 | 8.54 | 11.59 | 70.6 | 1.01 | 83 → 191 → 136 | 0.00% | 0.14 |
| nestjs-node@node24-native | 3 | 14,002 | 1.4% | 1.5% | 4.39 | 6.12 | 8.86 | 11.21 | 72.6 | 1.02 | 119 → 287 → 271 | 0.00% | 0.13 |
| express@node24-native | 3 | 13,971 | 0.9% | 1.2% | 4.29 | 7.78 | 9.56 | 11.89 | 72.6 | 1.01 | 97 → 226 → 226 | 0.00% | 0.14 |
| h3@node24-native | 3 | 13,921 | 1.4% | 1.6% | 4.38 | 6.72 | 8.85 | 11.43 | 73.4 | 1.02 | 89 → 270 → 267 | 0.00% | 0.13 |
| nestjs-fastify@node24-native | 3 | 13,579 | 0.4% | 1.5% | 4.52 | 6.32 | 8.97 | 11.43 | 74.8 | 1.02 | 122 → 260 → 258 | 0.00% | 0.13 |
| hono@node24-native | 3 | 13,372 | 1.1% | 1.7% | 4.54 | 6.84 | 9.26 | 13.97 | 76.6 | 1.02 | 95 → 365 → 359 | 0.00% | 0.13 |
| nestjs-express@node24-native | 3 | 11,671 | 0.6% | 1.5% | 5.29 | 7.03 | 10.49 | 12.75 | 87.3 | 1.02 | 115 → 267 → 267 | 0.00% | 0.12 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node24-native -0.3% / -0.5%; bun-serve@bun-native -0.9% / -1.2%; elysia@bun-native -0.6% / -2.9%; hono@bun-native 0.1% / -2.7%; node-http@bun-native -0.8% / -0.9%; fastify@bun-native -0.3% / -0.8%; h3@bun-native -0.2% / -1.1%; fastify@node24-native -0.6% / -1.2%; node-http@node24-native -0.5% / -1.1%; express@bun-native -1.9% / -2.9%; nestjs-node@bun-native -1.0% / -1.1%; ultimate-express@node24-native -1.2% / -1.7%; nestjs-fastify@bun-native 0.2% / 1.5%; elysia@node24-native -0.4% / -0.7%; nestjs-express@bun-native 0.3% / 1.0%; nestjs-node@node24-native 0.2% / 1.2%; express@node24-native -0.2% / -0.2%; h3@node24-native 0.0% / 0.3%; nestjs-fastify@node24-native 0.0% / -0.4%; hono@node24-native -0.5% / -0.8%; nestjs-express@node24-native 0.5% / 0.5%.

## mixed-open-5k — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.08 | 0.70 | 1.29 | 2.19 | 64.1 | 0.32 | 52 → 83 → 71 | 0.00% | 5 µs |
| elysia@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.08 | 0.69 | 1.27 | 2.14 | 66.9 | 0.33 | 60 → 94 → 77 | 0.00% | 7 µs |
| elysia@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.63 | 1.17 | 2.19 | 97.6 | 0.49 | 100 → 213 → 213 | 0.00% | 11 µs |
| express@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.10 | 0.87 | 1.39 | 2.42 | 88.6 | 0.44 | 64 → 119 → 104 | 0.00% | 11 µs |
| express@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.64 | 1.11 | 1.92 | 99.1 | 0.50 | 97 → 210 → 210 | 0.00% | 9 µs |
| fastify@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.09 | 0.79 | 1.35 | 2.29 | 74.9 | 0.37 | 68 → 122 → 98 | 0.00% | 11 µs |
| fastify@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.10 | 0.55 | 1.07 | 2.84 | 81.8 | 0.41 | 95 → 207 → 207 | 0.00% | 16 µs |
| h3@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.09 | 0.61 | 1.12 | 1.77 | 76.9 | 0.38 | 55 → 83 → 71 | 0.00% | 10 µs |
| h3@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.87 | 1.68 | 17.28 | 99.7 | 0.50 | 91 → 231 → 231 | 0.00% | 12 µs |
| hono@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.09 | 0.69 | 1.25 | 2.07 | 71.1 | 0.36 | 54 → 88 → 73 | 0.00% | 10 µs |
| hono@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 0.88 | 1.66 | 3.52 | 101.5 | 0.51 | 96 → 246 → 246 | 0.00% | 12 µs |
| nestjs-express@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 1.01 | 1.54 | 2.75 | 104.7 | 0.52 | 84 → 150 → 118 | 0.00% | 11 µs |
| nestjs-express@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 0.62 | 1.05 | 2.13 | 110.9 | 0.55 | 114 → 230 → 229 | 0.00% | 10 µs |
| nestjs-fastify@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.93 | 1.48 | 3.23 | 95.4 | 0.48 | 86 → 145 → 118 | 0.00% | 15 µs |
| nestjs-fastify@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.60 | 1.06 | 2.26 | 102.7 | 0.51 | 122 → 234 → 233 | 0.00% | 11 µs |
| nestjs-node@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.10 | 0.81 | 1.39 | 2.60 | 89.0 | 0.45 | 83 → 142 → 118 | 0.00% | 11 µs |
| nestjs-node@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.54 | 0.97 | 1.65 | 100.6 | 0.50 | 120 → 254 → 254 | 0.00% | 9 µs |
| node-http@bun-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.09 | 0.70 | 1.29 | 2.14 | 71.7 | 0.36 | 55 → 96 → 82 | 0.00% | 12 µs |
| node-http@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.10 | 0.52 | 1.06 | 1.78 | 82.0 | 0.41 | 88 → 203 → 203 | 0.00% | 8 µs |
| ultimate-express@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 1.30 | 8.76 | 13.01 | 95.7 | 0.48 | 103 → 275 → 275 | 0.00% | 12 µs |
| uwebsockets@node24-native | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.08 | 0.59 | 1.20 | 1.93 | 61.9 | 0.31 | 81 → 138 → 138 | 0.00% | 11 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-native 0.0% / 0.0%; elysia@bun-native 0.0% / 0.0%; elysia@node24-native 0.0% / 0.0%; express@bun-native 0.0% / 0.0%; express@node24-native 0.0% / 0.0%; fastify@bun-native 0.0% / 0.0%; fastify@node24-native 0.0% / 0.0%; h3@bun-native 0.0% / 0.0%; h3@node24-native 0.0% / 0.0%; hono@bun-native 0.0% / 0.0%; hono@node24-native 0.0% / 0.0%; nestjs-express@bun-native 0.0% / 0.0%; nestjs-express@node24-native 0.0% / 0.0%; nestjs-fastify@bun-native 0.0% / 0.0%; nestjs-fastify@node24-native 0.0% / 0.0%; nestjs-node@bun-native 0.0% / 0.0%; nestjs-node@node24-native 0.0% / 0.0%; node-http@bun-native 0.0% / 0.0%; node-http@node24-native 0.0% / 0.0%; ultimate-express@node24-native 0.0% / 0.0%; uwebsockets@node24-native 0.0% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-native 0.00%; elysia@bun-native 0.00%; elysia@node24-native 0.00%; express@bun-native 0.00%; express@node24-native 0.00%; fastify@bun-native 0.00%; fastify@node24-native 0.00%; h3@bun-native 0.00%; h3@node24-native 0.12%; hono@bun-native 0.00%; hono@node24-native 0.00%; nestjs-express@bun-native 0.00%; nestjs-express@node24-native 0.00%; nestjs-fastify@bun-native 0.00%; nestjs-fastify@node24-native 0.00%; nestjs-node@bun-native 0.00%; nestjs-node@node24-native 0.00%; node-http@bun-native 0.00%; node-http@node24-native 0.00%; ultimate-express@node24-native 0.11%; uwebsockets@node24-native 0.00%.

## orders-write-closed-c64 — scenario `orders-write`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node24-native | 1 | 38,168 | —% | 1.0% | 1.54 | 2.72 | 4.54 | 8.20 | 26.8 | 1.02 | 81 → 233 → 231 | 0.00% | 0.27 |
| bun-serve@bun-native | 1 | 37,123 | —% | 1.5% | 1.54 | 3.01 | 4.41 | 7.68 | 27.5 | 1.02 | 52 → 93 → 68 | 0.00% | 0.26 |
| elysia@bun-native | 1 | 35,211 | —% | 2.8% | 1.63 | 3.29 | 4.47 | 7.61 | 28.9 | 1.02 | 60 → 104 → 78 | 0.00% | 0.26 |
| node-http@bun-native | 1 | 28,913 | —% | 1.6% | 2.01 | 3.62 | 4.93 | 7.85 | 35.2 | 1.02 | 55 → 127 → 80 | 0.00% | 0.22 |
| hono@bun-native | 1 | 28,834 | —% | 1.2% | 2.02 | 3.47 | 4.99 | 6.59 | 35.3 | 1.02 | 54 → 98 → 70 | 0.00% | 0.22 |
| fastify@bun-native | 1 | 27,713 | —% | 1.0% | 2.10 | 4.20 | 5.10 | 7.58 | 36.7 | 1.02 | 68 → 160 → 125 | 0.00% | 0.22 |
| fastify@node24-native | 1 | 19,663 | —% | 0.8% | 3.06 | 4.89 | 6.54 | 9.47 | 52.2 | 1.03 | 96 → 280 → 280 | 0.00% | 0.18 |
| h3@bun-native | 1 | 18,899 | —% | 1.5% | 3.17 | 4.38 | 6.54 | 8.74 | 54.3 | 1.03 | 55 → 90 → 69 | 0.00% | 0.17 |
| express@bun-native | 1 | 18,763 | —% | 1.6% | 3.16 | 5.21 | 6.55 | 8.96 | 54.1 | 1.01 | 65 → 145 → 116 | 0.00% | 0.17 |
| node-http@node24-native | 1 | 18,668 | —% | 0.9% | 3.24 | 4.94 | 6.65 | 9.24 | 55.4 | 1.03 | 87 → 232 → 231 | 0.00% | 0.17 |
| nestjs-node@bun-native | 1 | 17,611 | —% | 1.5% | 3.40 | 5.47 | 6.87 | 9.40 | 57.6 | 1.01 | 83 → 185 → 118 | 0.00% | 0.17 |
| nestjs-fastify@bun-native | 1 | 16,310 | —% | 1.0% | 3.66 | 5.78 | 7.45 | 10.30 | 62.1 | 1.01 | 86 → 189 → 120 | 0.00% | 0.17 |
| ultimate-express@node24-native | 1 | 16,002 | —% | 1.0% | 3.46 | 6.78 | 16.64 | 18.64 | 69.5 | 1.11 | 104 → 298 → 298 | 0.00% | 0.16 |
| elysia@node24-native | 1 | 14,675 | —% | 1.3% | 4.12 | 6.56 | 8.27 | 10.77 | 70.1 | 1.03 | 98 → 265 → 264 | 0.00% | 0.15 |
| nestjs-express@bun-native | 1 | 13,246 | —% | 1.1% | 4.54 | 6.57 | 9.06 | 11.63 | 76.5 | 1.01 | 84 → 180 → 130 | 0.00% | 0.14 |
| express@node24-native | 1 | 12,598 | —% | 0.5% | 4.83 | 7.13 | 9.65 | 11.95 | 81.9 | 1.03 | 97 → 251 → 251 | 0.00% | 0.13 |
| nestjs-node@node24-native | 1 | 12,250 | —% | 1.5% | 4.96 | 6.92 | 9.93 | 12.21 | 84.0 | 1.03 | 119 → 338 → 335 | 0.00% | 0.13 |
| nestjs-fastify@node24-native | 1 | 12,008 | —% | 1.8% | 5.03 | 7.13 | 10.10 | 13.31 | 86.0 | 1.03 | 123 → 303 → 302 | 0.00% | 0.13 |
| h3@node24-native | 1 | 11,279 | —% | 1.1% | 5.26 | 10.39 | 10.93 | 13.56 | 93.0 | 1.05 | 91 → 306 → 305 | 0.00% | 0.12 |
| nestjs-express@node24-native | 1 | 9,748 | —% | 1.0% | 6.26 | 8.13 | 12.50 | 14.64 | 106.3 | 1.04 | 114 → 302 → 301 | 0.00% | 0.11 |
| hono@node24-native | 1 | 8,645 | —% | 1.7% | 6.73 | 13.35 | 14.68 | 20.96 | 124.4 | 1.08 | 92 → 391 → 391 | 0.00% | 0.10 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node24-native 0.3% / 0.3%; bun-serve@bun-native -0.9% / -0.9%; elysia@bun-native 3.5% / 3.5%; node-http@bun-native -2.6% / -2.6%; hono@bun-native -0.6% / -0.6%; fastify@bun-native -1.2% / -1.2%; fastify@node24-native -0.3% / -0.3%; h3@bun-native 1.1% / 1.1%; express@bun-native -2.2% / -2.2%; node-http@node24-native -0.5% / -0.5%; nestjs-node@bun-native -1.4% / -1.4%; nestjs-fastify@bun-native -1.4% / -1.4%; ultimate-express@node24-native -0.9% / -0.9%; elysia@node24-native -1.3% / -1.3%; nestjs-express@bun-native -0.5% / -0.5%; express@node24-native -0.4% / -0.4%; nestjs-node@node24-native -0.1% / -0.1%; nestjs-fastify@node24-native -0.9% / -0.9%; h3@node24-native 0.3% / 0.3%; nestjs-express@node24-native 0.1% / 0.1%; hono@node24-native -0.7% / -0.7%.

## Validity flags

None.

## Response equivalence (golden transcript)

| Target | Result | Identical responses | Serialisation-only byte differences |
|---|---|---|---|
| bun-serve@bun-native | PASS | 4038/4038 | 0 |
| elysia@bun-native | PASS | 4038/4038 | 0 |
| elysia@node24-native | PASS | 4038/4038 | 0 |
| express@bun-native | PASS | 4038/4038 | 0 |
| express@node24-native | PASS | 4038/4038 | 0 |
| fastify@bun-native | PASS | 4038/4038 | 0 |
| fastify@node24-native | PASS | 4038/4038 | 0 |
| h3@bun-native | PASS | 4038/4038 | 0 |
| h3@node24-native | PASS | 4038/4038 | 0 |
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
| ultimate-express@node24-native | PASS | 4038/4038 | 0 |
| uwebsockets@node24-native | PASS | 4038/4038 | 0 |
