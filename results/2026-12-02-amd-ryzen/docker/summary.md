# Results: docker

Generated 2026-12-02T06:20:57.018Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|
| bun-serve@bun-docker | PASS | 74/74 | 956 ms |
| elysia@bun-docker | PASS | 74/74 | 960 ms |
| elysia@node24-docker | PASS | 74/74 | 990 ms |
| elysia@node26-docker | PASS | 74/74 | 981 ms |
| express@bun-docker | PASS | 74/74 | 988 ms |
| express@node24-docker | PASS | 74/74 | 972 ms |
| express@node26-docker | PASS | 74/74 | 984 ms |
| fastify@bun-docker | PASS | 74/74 | 993 ms |
| fastify@node24-docker | PASS | 74/74 | 982 ms |
| fastify@node26-docker | PASS | 74/74 | 975 ms |
| h3@bun-docker | PASS | 74/74 | 971 ms |
| h3@node24-docker | PASS | 74/74 | 972 ms |
| h3@node26-docker | PASS | 74/74 | 980 ms |
| hono@bun-docker | PASS | 74/74 | 992 ms |
| hono@node24-docker | PASS | 74/74 | 980 ms |
| hono@node26-docker | PASS | 74/74 | 994 ms |
| nestjs-express@bun-docker | PASS | 74/74 | 1000 ms |
| nestjs-express@node24-docker | PASS | 74/74 | 987 ms |
| nestjs-express@node26-docker | PASS | 74/74 | 977 ms |
| nestjs-fastify@bun-docker | PASS | 74/74 | 1000 ms |
| nestjs-fastify@node24-docker | PASS | 74/74 | 1006 ms |
| nestjs-fastify@node26-docker | PASS | 74/74 | 988 ms |
| nestjs-node@bun-docker | PASS | 74/74 | 983 ms |
| nestjs-node@node24-docker | PASS | 74/74 | 990 ms |
| nestjs-node@node26-docker | PASS | 74/74 | 979 ms |
| node-http@bun-docker | PASS | 74/74 | 965 ms |
| node-http@node24-docker | PASS | 74/74 | 962 ms |
| node-http@node26-docker | PASS | 74/74 | 958 ms |
| ultimate-express@node24-docker | PASS | 74/74 | 973 ms |
| ultimate-express@node26-docker | PASS | 74/74 | 964 ms |
| uwebsockets@node24-docker | PASS | 74/74 | 969 ms |
| uwebsockets@node26-docker | PASS | 74/74 | 964 ms |

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|
| bun-serve@bun-docker | 5 | 217 / 222 ms | 49 ms | 52.0 MiB |
| elysia@bun-docker | 5 | 257 / 265 ms | 80 ms | 59.3 MiB |
| elysia@node24-docker | 5 | 369 / 375 ms | 199 ms | 100.4 MiB |
| elysia@node26-docker | 5 | 377 / 389 ms | 199 ms | 98.6 MiB |
| express@bun-docker | 5 | 281 / 291 ms | 111 ms | 64.0 MiB |
| express@node24-docker | 5 | 335 / 345 ms | 159 ms | 96.5 MiB |
| express@node26-docker | 5 | 319 / 351 ms | 154 ms | 97.1 MiB |
| fastify@bun-docker | 5 | 325 / 331 ms | 152 ms | 67.6 MiB |
| fastify@node24-docker | 5 | 353 / 356 ms | 180 ms | 95.1 MiB |
| fastify@node26-docker | 5 | 348 / 363 ms | 175 ms | 95.0 MiB |
| h3@bun-docker | 5 | 233 / 238 ms | 57 ms | 54.5 MiB |
| h3@node24-docker | 5 | 288 / 298 ms | 119 ms | 88.7 MiB |
| h3@node26-docker | 5 | 293 / 308 ms | 122 ms | 89.7 MiB |
| hono@bun-docker | 5 | 217 / 220 ms | 52 ms | 53.4 MiB |
| hono@node24-docker | 5 | 301 / 307 ms | 127 ms | 92.2 MiB |
| hono@node26-docker | 5 | 300 / 306 ms | 127 ms | 94.1 MiB |
| nestjs-express@bun-docker | 5 | 381 / 385 ms | 207 ms | 83.2 MiB |
| nestjs-express@node24-docker | 5 | 517 / 534 ms | 343 ms | 116.5 MiB |
| nestjs-express@node26-docker | 5 | 516 / 518 ms | 334 ms | 113.7 MiB |
| nestjs-fastify@bun-docker | 5 | 419 / 424 ms | 244 ms | 85.5 MiB |
| nestjs-fastify@node24-docker | 5 | 540 / 556 ms | 365 ms | 119.8 MiB |
| nestjs-fastify@node26-docker | 5 | 530 / 543 ms | 363 ms | 116.8 MiB |
| nestjs-node@bun-docker | 5 | 379 / 386 ms | 197 ms | 83.1 MiB |
| nestjs-node@node24-docker | 5 | 519 / 532 ms | 346 ms | 117.5 MiB |
| nestjs-node@node26-docker | 5 | 505 / 513 ms | 334 ms | 114.9 MiB |
| node-http@bun-docker | 5 | 228 / 245 ms | 57 ms | 55.1 MiB |
| node-http@node24-docker | 5 | 278 / 284 ms | 107 ms | 87.6 MiB |
| node-http@node26-docker | 5 | 272 / 278 ms | 107 ms | 88.8 MiB |
| ultimate-express@node24-docker | 5 | 312 / 313 ms | 142 ms | 101.7 MiB |
| ultimate-express@node26-docker | 5 | 312 / 322 ms | 137 ms | 98.2 MiB |
| uwebsockets@node24-docker | 5 | 260 / 267 ms | 93 ms | 80.6 MiB |
| uwebsockets@node26-docker | 5 | 260 / 264 ms | 91 ms | 80.1 MiB |

## auth-closed-c64 — scenario `auth-me`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node26-docker | 1 | 63,875 | —% | 1.0% | 0.88 | 1.71 | 2.84 | 8.72 | 15.7 | 1.00 | 80 → 88 → 88 | 0.00% | 0.43 |
| bun-serve@bun-docker | 1 | 63,516 | —% | 1.6% | 0.84 | 1.75 | 3.13 | 8.20 | 15.9 | 1.01 | 52 → 63 → 54 | 0.00% | 0.41 |
| uwebsockets@node24-docker | 1 | 61,616 | —% | 1.1% | 0.92 | 1.78 | 2.97 | 8.42 | 16.2 | 1.00 | 80 → 88 → 87 | 0.00% | 0.41 |
| elysia@bun-docker | 1 | 59,391 | —% | 1.7% | 0.92 | 1.88 | 3.12 | 7.77 | 17.0 | 1.01 | 59 → 72 → 61 | 0.00% | 0.38 |
| h3@bun-docker | 1 | 54,649 | —% | 1.2% | 1.00 | 2.02 | 3.23 | 7.79 | 18.5 | 1.01 | 55 → 69 → 59 | 0.00% | 0.35 |
| hono@bun-docker | 1 | 54,586 | —% | 1.2% | 0.99 | 1.99 | 3.42 | 8.11 | 18.5 | 1.01 | 54 → 67 → 58 | 0.00% | 0.36 |
| fastify@bun-docker | 1 | 52,299 | —% | 1.4% | 1.06 | 2.22 | 3.38 | 8.13 | 19.1 | 1.00 | 68 → 111 → 97 | 0.00% | 0.36 |
| node-http@bun-docker | 1 | 51,285 | —% | 2.1% | 1.06 | 2.10 | 3.27 | 7.94 | 19.4 | 1.00 | 55 → 98 → 78 | 0.00% | 0.36 |
| express@bun-docker | 1 | 42,406 | —% | 1.6% | 1.32 | 2.55 | 3.81 | 7.86 | 23.6 | 1.00 | 64 → 110 → 85 | 0.00% | 0.29 |
| ultimate-express@node24-docker | 1 | 41,127 | —% | 2.1% | 1.37 | 2.61 | 4.15 | 8.56 | 25.6 | 1.05 | 102 → 136 → 135 | 0.00% | 0.31 |
| fastify@node26-docker | 1 | 41,016 | —% | 1.0% | 1.42 | 2.50 | 3.98 | 8.05 | 24.4 | 1.00 | 96 → 112 → 112 | 0.00% | 0.28 |
| node-http@node26-docker | 1 | 40,299 | —% | 1.0% | 1.45 | 2.41 | 3.85 | 8.11 | 24.9 | 1.00 | 87 → 104 → 104 | 0.00% | 0.28 |
| nestjs-node@bun-docker | 1 | 38,490 | —% | 1.4% | 1.48 | 2.96 | 4.37 | 8.10 | 25.9 | 1.00 | 83 → 143 → 131 | 0.00% | 0.28 |
| fastify@node24-docker | 1 | 36,035 | —% | 1.8% | 1.64 | 2.56 | 4.08 | 8.21 | 27.8 | 1.00 | 95 → 126 → 126 | 0.00% | 0.26 |
| ultimate-express@node26-docker | 1 | 35,099 | —% | 1.8% | 1.45 | 3.59 | 5.02 | 8.61 | 35.4 | 1.24 | 97 → 119 → 118 | 0.00% | 0.25 |
| nestjs-fastify@bun-docker | 1 | 34,178 | —% | 2.1% | 1.67 | 3.24 | 4.68 | 8.01 | 29.3 | 1.00 | 86 → 152 → 99 | 0.00% | 0.25 |
| node-http@node24-docker | 1 | 33,467 | —% | 0.7% | 1.79 | 2.59 | 4.10 | 8.08 | 29.9 | 1.00 | 88 → 120 → 120 | 0.00% | 0.24 |
| h3@node26-docker | 1 | 31,543 | —% | 1.0% | 1.89 | 2.76 | 4.42 | 8.05 | 31.7 | 1.00 | 90 → 113 → 112 | 0.00% | 0.23 |
| nestjs-express@bun-docker | 1 | 31,199 | —% | 2.2% | 1.84 | 3.37 | 4.84 | 8.12 | 32.1 | 1.00 | 83 → 137 → 119 | 0.00% | 0.23 |
| hono@node26-docker | 1 | 30,796 | —% | 1.1% | 1.94 | 2.73 | 4.33 | 8.15 | 32.5 | 1.00 | 92 → 112 → 111 | 0.00% | 0.23 |
| express@node26-docker | 1 | 29,281 | —% | 1.0% | 2.04 | 2.88 | 4.42 | 7.63 | 34.2 | 1.00 | 97 → 113 → 112 | 0.00% | 0.22 |
| h3@node24-docker | 1 | 28,684 | —% | 0.7% | 2.10 | 2.87 | 4.52 | 8.19 | 34.9 | 1.00 | 90 → 126 → 126 | 0.00% | 0.22 |
| hono@node24-docker | 1 | 27,963 | —% | 0.9% | 2.15 | 2.96 | 4.54 | 8.28 | 35.8 | 1.00 | 95 → 129 → 129 | 0.00% | 0.21 |
| elysia@node26-docker | 1 | 27,361 | —% | 1.6% | 2.20 | 3.00 | 4.47 | 7.43 | 36.6 | 1.00 | 99 → 115 → 115 | 0.00% | 0.21 |
| nestjs-node@node26-docker | 1 | 26,759 | —% | 0.8% | 2.25 | 3.01 | 4.70 | 7.83 | 37.5 | 1.00 | 115 → 131 → 130 | 0.00% | 0.21 |
| express@node24-docker | 1 | 25,866 | —% | 1.0% | 2.36 | 2.96 | 4.74 | 7.43 | 38.6 | 1.00 | 96 → 127 → 127 | 0.00% | 0.20 |
| elysia@node24-docker | 1 | 24,894 | —% | 1.4% | 2.44 | 3.17 | 4.92 | 8.13 | 40.1 | 1.00 | 98 → 129 → 128 | 0.00% | 0.20 |
| nestjs-fastify@node26-docker | 1 | 23,990 | —% | 0.8% | 2.50 | 3.45 | 5.33 | 8.76 | 41.8 | 1.00 | 117 → 139 → 139 | 0.00% | 0.20 |
| nestjs-node@node24-docker | 1 | 22,260 | —% | 0.9% | 2.72 | 3.57 | 5.51 | 8.86 | 44.9 | 1.00 | 119 → 146 → 146 | 0.00% | 0.19 |
| nestjs-fastify@node24-docker | 1 | 20,872 | —% | 1.0% | 2.90 | 3.92 | 5.86 | 9.05 | 47.9 | 1.00 | 121 → 155 → 155 | 0.00% | 0.19 |
| nestjs-express@node24-docker | 1 | 17,389 | —% | 1.6% | 3.49 | 4.58 | 6.98 | 9.65 | 57.4 | 1.00 | 117 → 147 → 146 | 0.00% | 0.17 |
| nestjs-express@node26-docker | 1 | 17,276 | —% | 1.5% | 3.49 | 4.74 | 7.16 | 9.67 | 58.1 | 1.00 | 114 → 142 → 135 | 0.00% | 0.16 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node26-docker -0.3% / -0.3%; bun-serve@bun-docker -0.8% / -0.8%; uwebsockets@node24-docker -0.2% / -0.2%; elysia@bun-docker 0.3% / 0.3%; h3@bun-docker -0.8% / -0.8%; hono@bun-docker -1.1% / -1.1%; fastify@bun-docker -0.1% / -0.1%; node-http@bun-docker -0.6% / -0.6%; express@bun-docker -1.0% / -1.0%; ultimate-express@node24-docker -2.1% / -2.1%; fastify@node26-docker 0.2% / 0.2%; node-http@node26-docker -0.1% / -0.1%; nestjs-node@bun-docker 1.1% / 1.1%; fastify@node24-docker -0.3% / -0.3%; ultimate-express@node26-docker -1.9% / -1.9%; nestjs-fastify@bun-docker -1.0% / -1.0%; node-http@node24-docker -0.2% / -0.2%; h3@node26-docker -0.9% / -0.9%; nestjs-express@bun-docker -3.8% / -3.8%; hono@node26-docker -0.5% / -0.5%; express@node26-docker -0.1% / -0.1%; h3@node24-docker -0.0% / -0.0%; hono@node24-docker -0.7% / -0.7%; elysia@node26-docker 1.2% / 1.2%; nestjs-node@node26-docker -0.2% / -0.2%; express@node24-docker -1.5% / -1.5%; elysia@node24-docker -1.1% / -1.1%; nestjs-fastify@node26-docker -0.8% / -0.8%; nestjs-node@node24-docker -0.3% / -0.3%; nestjs-fastify@node24-docker 0.1% / 0.1%; nestjs-express@node24-docker -1.9% / -1.9%; nestjs-express@node26-docker -0.0% / -0.0%.

## catalog-closed-c64 — scenario `catalog`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node26-docker | 1 | 37,561 | —% | 1.7% | 1.59 | 2.81 | 3.60 | 7.36 | 26.5 | 1.00 | 80 → 90 → 89 | 0.00% | 0.27 |
| uwebsockets@node24-docker | 1 | 35,437 | —% | 1.0% | 1.69 | 2.94 | 4.05 | 7.81 | 28.1 | 0.99 | 81 → 89 → 89 | 0.00% | 0.26 |
| elysia@bun-docker | 1 | 33,372 | —% | 1.0% | 1.78 | 3.10 | 4.09 | 7.12 | 30.1 | 1.00 | 59 → 78 → 63 | 0.00% | 0.25 |
| bun-serve@bun-docker | 1 | 32,622 | —% | 2.1% | 1.80 | 3.25 | 4.48 | 8.05 | 30.7 | 1.00 | 52 → 70 → 56 | 0.00% | 0.24 |
| fastify@node26-docker | 1 | 30,005 | —% | 1.0% | 2.01 | 3.15 | 4.45 | 7.70 | 33.3 | 1.00 | 94 → 115 → 115 | 0.00% | 0.24 |
| hono@bun-docker | 1 | 29,695 | —% | 1.3% | 2.00 | 3.33 | 4.55 | 7.36 | 33.8 | 1.00 | 54 → 75 → 58 | 0.00% | 0.22 |
| h3@bun-docker | 1 | 28,989 | —% | 2.0% | 2.04 | 3.44 | 4.73 | 7.91 | 34.6 | 1.00 | 54 → 75 → 59 | 0.00% | 0.22 |
| fastify@bun-docker | 1 | 28,878 | —% | 1.2% | 2.06 | 3.43 | 4.79 | 7.74 | 34.6 | 1.00 | 68 → 107 → 87 | 0.00% | 0.23 |
| node-http@node26-docker | 1 | 28,621 | —% | 1.2% | 2.11 | 3.25 | 4.55 | 7.88 | 34.9 | 1.00 | 88 → 108 → 108 | 0.00% | 0.23 |
| ultimate-express@node24-docker | 1 | 27,674 | —% | 2.2% | 2.18 | 3.30 | 4.66 | 7.04 | 36.5 | 1.01 | 101 → 136 → 136 | 0.00% | 0.23 |
| node-http@bun-docker | 1 | 27,583 | —% | 1.5% | 2.13 | 3.68 | 5.00 | 8.06 | 36.2 | 1.00 | 55 → 89 → 70 | 0.00% | 0.23 |
| fastify@node24-docker | 1 | 27,511 | —% | 1.5% | 2.19 | 3.41 | 4.83 | 7.66 | 36.2 | 1.00 | 96 → 129 → 129 | 0.00% | 0.23 |
| elysia@node26-docker | 1 | 25,556 | —% | 1.5% | 2.38 | 3.44 | 4.97 | 7.66 | 39.1 | 1.00 | 98 → 115 → 115 | 0.00% | 0.22 |
| h3@node26-docker | 1 | 24,745 | —% | 1.0% | 2.45 | 3.63 | 5.15 | 8.01 | 40.4 | 1.00 | 90 → 115 → 115 | 0.00% | 0.21 |
| node-http@node24-docker | 1 | 24,554 | —% | 1.2% | 2.47 | 3.71 | 5.24 | 8.21 | 40.6 | 1.00 | 88 → 117 → 117 | 0.00% | 0.21 |
| nestjs-node@bun-docker | 1 | 24,430 | —% | 0.8% | 2.44 | 3.83 | 5.45 | 8.34 | 40.9 | 1.00 | 83 → 130 → 101 | 0.00% | 0.21 |
| elysia@node24-docker | 1 | 23,724 | —% | 1.0% | 2.58 | 3.61 | 5.28 | 7.62 | 42.0 | 1.00 | 99 → 128 → 128 | 0.00% | 0.21 |
| nestjs-node@node26-docker | 1 | 23,645 | —% | 1.0% | 2.57 | 3.71 | 5.37 | 7.95 | 42.3 | 1.00 | 115 → 132 → 130 | 0.00% | 0.21 |
| ultimate-express@node26-docker | 1 | 23,309 | —% | 2.0% | 2.35 | 4.66 | 6.37 | 9.65 | 50.8 | 1.18 | 98 → 116 → 115 | 0.00% | 0.20 |
| express@bun-docker | 1 | 22,827 | —% | 1.9% | 2.59 | 4.12 | 5.76 | 8.12 | 43.9 | 1.00 | 64 → 109 → 90 | 0.00% | 0.20 |
| hono@node26-docker | 1 | 22,798 | —% | 1.0% | 2.67 | 3.93 | 5.54 | 8.06 | 43.8 | 1.00 | 92 → 114 → 113 | 0.00% | 0.21 |
| h3@node24-docker | 1 | 22,626 | —% | 0.9% | 2.69 | 3.95 | 5.55 | 8.47 | 44.0 | 1.00 | 90 → 131 → 131 | 0.00% | 0.21 |
| nestjs-fastify@bun-docker | 1 | 22,354 | —% | 2.8% | 2.65 | 4.18 | 5.76 | 8.50 | 44.7 | 1.00 | 85 → 131 → 100 | 0.00% | 0.20 |
| express@node26-docker | 1 | 21,743 | —% | 0.8% | 2.81 | 3.94 | 5.73 | 8.49 | 46.0 | 1.00 | 98 → 121 → 121 | 0.00% | 0.19 |
| nestjs-fastify@node26-docker | 1 | 21,727 | —% | 1.9% | 2.79 | 4.07 | 5.80 | 8.54 | 46.0 | 1.00 | 115 → 138 → 137 | 0.00% | 0.19 |
| hono@node24-docker | 1 | 21,386 | —% | 1.2% | 2.86 | 4.07 | 5.83 | 8.47 | 46.7 | 1.00 | 91 → 142 → 142 | 0.00% | 0.20 |
| nestjs-node@node24-docker | 1 | 19,836 | —% | 2.2% | 3.07 | 4.41 | 6.36 | 9.54 | 50.2 | 1.00 | 119 → 148 → 148 | 0.00% | 0.19 |
| nestjs-express@bun-docker | 1 | 19,607 | —% | 1.5% | 3.04 | 4.56 | 6.37 | 8.95 | 51.0 | 1.00 | 83 → 129 → 99 | 0.00% | 0.19 |
| nestjs-fastify@node24-docker | 1 | 19,375 | —% | 1.6% | 3.15 | 4.41 | 6.41 | 9.19 | 51.5 | 1.00 | 120 → 155 → 155 | 0.00% | 0.18 |
| express@node24-docker | 1 | 19,296 | —% | 1.1% | 3.17 | 4.44 | 6.41 | 8.96 | 51.6 | 1.00 | 97 → 129 → 129 | 0.00% | 0.18 |
| nestjs-express@node26-docker | 1 | 17,773 | —% | 1.0% | 3.44 | 4.73 | 6.97 | 9.71 | 56.2 | 1.00 | 117 → 134 → 134 | 0.00% | 0.17 |
| nestjs-express@node24-docker | 1 | 15,757 | —% | 1.4% | 3.90 | 5.21 | 7.79 | 10.47 | 63.3 | 1.00 | 118 → 150 → 150 | 0.00% | 0.16 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node26-docker -1.0% / -1.0%; uwebsockets@node24-docker -0.2% / -0.2%; elysia@bun-docker 0.7% / 0.7%; bun-serve@bun-docker 0.5% / 0.5%; fastify@node26-docker -0.4% / -0.4%; hono@bun-docker -0.3% / -0.3%; h3@bun-docker -0.9% / -0.9%; fastify@bun-docker -0.7% / -0.7%; node-http@node26-docker -0.9% / -0.9%; ultimate-express@node24-docker 2.1% / 2.1%; node-http@bun-docker -1.3% / -1.3%; fastify@node24-docker -0.3% / -0.3%; elysia@node26-docker -1.7% / -1.7%; h3@node26-docker -0.0% / -0.0%; node-http@node24-docker -0.4% / -0.4%; nestjs-node@bun-docker 0.1% / 0.1%; elysia@node24-docker -0.9% / -0.9%; nestjs-node@node26-docker 0.7% / 0.7%; ultimate-express@node26-docker 0.7% / 0.7%; express@bun-docker 0.8% / 0.8%; hono@node26-docker -0.8% / -0.8%; h3@node24-docker 0.0% / 0.0%; nestjs-fastify@bun-docker 1.9% / 1.9%; express@node26-docker 0.4% / 0.4%; nestjs-fastify@node26-docker -1.4% / -1.4%; hono@node24-docker -0.7% / -0.7%; nestjs-node@node24-docker -1.1% / -1.1%; nestjs-express@bun-docker -1.2% / -1.2%; nestjs-fastify@node24-docker -1.0% / -1.0%; express@node24-docker -0.7% / -0.7%; nestjs-express@node26-docker 0.1% / 0.1%; nestjs-express@node24-docker 0.4% / 0.4%.

## health-closed-c64 — scenario `health`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node26-docker | 1 | 105,755 | —% | 0.7% | 0.52 | 1.02 | 1.56 | 8.45 | 9.3 | 0.98 | 80 → 84 → 84 | 0.00% | 0.66 |
| uwebsockets@node24-docker | 1 | 103,840 | —% | 0.8% | 0.53 | 1.05 | 1.58 | 8.38 | 9.5 | 0.98 | 81 → 84 → 84 | 0.00% | 0.63 |
| bun-serve@bun-docker | 1 | 89,118 | —% | 1.3% | 0.62 | 1.24 | 1.80 | 7.70 | 11.4 | 1.02 | 52 → 59 → 52 | 0.00% | 0.54 |
| elysia@bun-docker | 1 | 84,118 | —% | 1.2% | 0.66 | 1.31 | 2.14 | 8.04 | 12.0 | 1.01 | 59 → 70 → 60 | 0.00% | 0.51 |
| hono@bun-docker | 1 | 78,874 | —% | 1.7% | 0.70 | 1.40 | 2.09 | 7.89 | 12.8 | 1.01 | 53 → 63 → 55 | 0.00% | 0.49 |
| h3@bun-docker | 1 | 76,181 | —% | 1.2% | 0.72 | 1.45 | 2.42 | 8.31 | 13.3 | 1.01 | 54 → 67 → 56 | 0.00% | 0.47 |
| fastify@bun-docker | 1 | 71,972 | —% | 1.4% | 0.77 | 1.51 | 2.67 | 8.19 | 13.8 | 0.99 | 68 → 107 → 77 | 0.00% | 0.48 |
| fastify@node26-docker | 1 | 71,782 | —% | 1.0% | 0.79 | 1.53 | 2.08 | 8.02 | 13.9 | 1.00 | 94 → 109 → 109 | 0.00% | 0.47 |
| node-http@node26-docker | 1 | 70,763 | —% | 1.1% | 0.79 | 1.54 | 2.55 | 8.43 | 14.1 | 0.99 | 89 → 105 → 105 | 0.00% | 0.47 |
| node-http@bun-docker | 1 | 69,758 | —% | 1.5% | 0.79 | 1.55 | 2.82 | 8.42 | 14.3 | 0.99 | 55 → 86 → 71 | 0.00% | 0.47 |
| fastify@node24-docker | 1 | 65,982 | —% | 1.1% | 0.85 | 1.66 | 2.79 | 8.42 | 15.1 | 0.99 | 95 → 123 → 123 | 0.00% | 0.44 |
| node-http@node24-docker | 1 | 64,008 | —% | 1.4% | 0.89 | 1.74 | 2.39 | 8.16 | 15.5 | 0.99 | 87 → 117 → 117 | 0.00% | 0.42 |
| nestjs-node@bun-docker | 1 | 61,094 | —% | 1.2% | 0.92 | 1.79 | 2.71 | 8.10 | 16.3 | 1.00 | 84 → 124 → 99 | 0.00% | 0.39 |
| h3@node26-docker | 1 | 60,558 | —% | 1.2% | 0.93 | 1.81 | 2.89 | 8.57 | 16.5 | 1.00 | 88 → 111 → 110 | 0.00% | 0.40 |
| elysia@node26-docker | 1 | 60,506 | —% | 1.1% | 0.93 | 1.80 | 2.89 | 8.30 | 16.5 | 1.00 | 97 → 111 → 110 | 0.00% | 0.40 |
| express@bun-docker | 1 | 60,145 | —% | 0.9% | 0.92 | 1.80 | 2.95 | 8.47 | 16.6 | 1.00 | 64 → 104 → 82 | 0.00% | 0.42 |
| hono@node26-docker | 1 | 57,858 | —% | 1.4% | 0.98 | 1.89 | 2.71 | 7.99 | 17.3 | 1.00 | 96 → 112 → 111 | 0.00% | 0.39 |
| nestjs-node@node26-docker | 1 | 57,438 | —% | 1.9% | 0.98 | 1.88 | 3.06 | 8.23 | 17.4 | 1.00 | 116 → 128 → 126 | 0.00% | 0.38 |
| ultimate-express@node26-docker | 1 | 56,628 | —% | 1.9% | 0.81 | 2.87 | 4.25 | 8.66 | 23.3 | 1.32 | 98 → 116 → 115 | 0.00% | 0.40 |
| ultimate-express@node24-docker | 1 | 56,019 | —% | 1.2% | 0.82 | 3.23 | 5.25 | 8.67 | 23.3 | 1.31 | 102 → 131 → 131 | 0.00% | 0.40 |
| hono@node24-docker | 1 | 55,444 | —% | 1.7% | 1.05 | 1.99 | 2.67 | 7.94 | 18.0 | 1.00 | 93 → 125 → 125 | 0.00% | 0.36 |
| elysia@node24-docker | 1 | 55,379 | —% | 1.2% | 1.03 | 1.99 | 3.14 | 8.41 | 18.0 | 0.99 | 97 → 124 → 123 | 0.00% | 0.37 |
| h3@node24-docker | 1 | 55,218 | —% | 1.3% | 1.04 | 2.01 | 2.73 | 8.09 | 18.0 | 0.99 | 90 → 127 → 127 | 0.00% | 0.37 |
| express@node26-docker | 1 | 53,862 | —% | 1.0% | 1.05 | 2.04 | 3.22 | 8.26 | 18.5 | 1.00 | 97 → 112 → 112 | 0.00% | 0.36 |
| nestjs-fastify@bun-docker | 1 | 53,484 | —% | 1.4% | 1.04 | 2.08 | 3.52 | 8.22 | 18.7 | 1.00 | 85 → 129 → 104 | 0.00% | 0.36 |
| nestjs-fastify@node26-docker | 1 | 52,944 | —% | 1.3% | 1.07 | 2.05 | 3.28 | 8.34 | 18.9 | 1.00 | 116 → 135 → 135 | 0.00% | 0.37 |
| nestjs-node@node24-docker | 1 | 50,532 | —% | 1.6% | 1.13 | 2.17 | 3.47 | 8.13 | 19.7 | 1.00 | 117 → 139 → 138 | 0.00% | 0.34 |
| express@node24-docker | 1 | 48,708 | —% | 1.0% | 1.19 | 2.23 | 3.35 | 8.10 | 20.4 | 1.00 | 97 → 123 → 122 | 0.00% | 0.32 |
| nestjs-express@bun-docker | 1 | 47,729 | —% | 1.4% | 1.19 | 2.27 | 3.37 | 7.73 | 20.9 | 1.00 | 83 → 124 → 98 | 0.00% | 0.31 |
| nestjs-fastify@node24-docker | 1 | 43,590 | —% | 1.3% | 1.34 | 2.33 | 3.63 | 8.09 | 22.8 | 1.00 | 121 → 151 → 150 | 0.00% | 0.30 |
| nestjs-express@node26-docker | 1 | 38,974 | —% | 1.6% | 1.50 | 2.39 | 3.67 | 7.71 | 25.7 | 1.00 | 114 → 139 → 139 | 0.00% | 0.26 |
| nestjs-express@node24-docker | 1 | 35,893 | —% | 1.3% | 1.66 | 2.41 | 3.91 | 8.01 | 27.8 | 1.00 | 118 → 142 → 141 | 0.00% | 0.25 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node26-docker -0.1% / -0.1%; uwebsockets@node24-docker -0.3% / -0.3%; bun-serve@bun-docker -1.2% / -1.2%; elysia@bun-docker -0.2% / -0.2%; hono@bun-docker -3.2% / -3.2%; h3@bun-docker 0.6% / 0.6%; fastify@bun-docker -1.3% / -1.3%; fastify@node26-docker -0.9% / -0.9%; node-http@node26-docker -1.0% / -1.0%; node-http@bun-docker -1.6% / -1.6%; fastify@node24-docker -0.3% / -0.3%; node-http@node24-docker -1.3% / -1.3%; nestjs-node@bun-docker -1.0% / -1.0%; h3@node26-docker -0.9% / -0.9%; elysia@node26-docker 0.6% / 0.6%; express@bun-docker -0.3% / -0.3%; hono@node26-docker -1.3% / -1.3%; nestjs-node@node26-docker 1.4% / 1.4%; ultimate-express@node26-docker -0.1% / -0.1%; ultimate-express@node24-docker -0.4% / -0.4%; hono@node24-docker -0.1% / -0.1%; elysia@node24-docker -0.0% / -0.0%; h3@node24-docker -0.6% / -0.6%; express@node26-docker 0.4% / 0.4%; nestjs-fastify@bun-docker 1.2% / 1.2%; nestjs-fastify@node26-docker 0.4% / 0.4%; nestjs-node@node24-docker -0.5% / -0.5%; express@node24-docker 0.6% / 0.6%; nestjs-express@bun-docker 1.7% / 1.7%; nestjs-fastify@node24-docker 0.4% / 0.4%; nestjs-express@node26-docker -0.6% / -0.6%; nestjs-express@node24-docker -0.8% / -0.8%.

## mixed-closed-c64 — scenario `mixed`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node26-docker | 4 | 25,333 | 0.5% | 1.9% | 2.38 | 4.31 | 5.91 | 8.60 | 39.9 | 1.01 | 80 → 104 → 101 | 0.00% | 0.21 |
| uwebsockets@node24-docker | 4 | 25,159 | 1.9% | 1.9% | 2.41 | 4.31 | 5.95 | 8.84 | 40.0 | 1.01 | 80 → 119 → 117 | 0.00% | 0.21 |
| bun-serve@bun-docker | 4 | 24,935 | 0.3% | 1.6% | 2.39 | 4.46 | 6.16 | 8.97 | 40.5 | 1.01 | 52 → 84 → 70 | 0.00% | 0.21 |
| elysia@bun-docker | 6 | 23,795 | 0.7% | 1.8% | 2.50 | 4.64 | 6.41 | 9.02 | 42.4 | 1.01 | 59 → 94 → 78 | 0.00% | 0.20 |
| hono@bun-docker | 4 | 21,477 | 1.0% | 1.8% | 2.82 | 4.90 | 6.73 | 9.50 | 47.1 | 1.01 | 53 → 98 → 74 | 0.00% | 0.19 |
| node-http@bun-docker | 4 | 20,390 | 1.2% | 2.1% | 2.96 | 5.20 | 7.16 | 9.74 | 49.4 | 1.01 | 55 → 106 → 88 | 0.00% | 0.19 |
| fastify@bun-docker | 4 | 20,090 | 1.7% | 2.0% | 2.99 | 5.32 | 7.25 | 10.14 | 50.1 | 1.01 | 68 → 132 → 104 | 0.00% | 0.19 |
| node-http@node26-docker | 4 | 18,277 | 2.2% | 2.0% | 3.34 | 5.30 | 7.22 | 10.04 | 55.5 | 1.01 | 89 → 122 → 118 | 0.00% | 0.18 |
| fastify@node26-docker | 4 | 18,231 | 0.9% | 1.4% | 3.34 | 5.32 | 7.35 | 10.16 | 55.7 | 1.01 | 95 → 126 → 122 | 0.00% | 0.18 |
| h3@bun-docker | 4 | 17,644 | 1.4% | 1.7% | 3.37 | 5.63 | 7.62 | 10.29 | 57.5 | 1.01 | 54 → 87 → 70 | 0.00% | 0.18 |
| fastify@node24-docker | 4 | 17,194 | 0.8% | 1.8% | 3.57 | 5.55 | 7.64 | 10.47 | 58.8 | 1.01 | 95 → 143 → 141 | 0.00% | 0.17 |
| node-http@node24-docker | 4 | 16,785 | 1.0% | 1.8% | 3.66 | 5.66 | 7.73 | 10.50 | 60.2 | 1.01 | 87 → 134 → 133 | 0.00% | 0.17 |
| express@bun-docker | 4 | 15,765 | 0.9% | 2.9% | 3.77 | 7.04 | 9.18 | 12.05 | 63.9 | 1.01 | 64 → 127 → 100 | 0.00% | 0.18 |
| nestjs-node@bun-docker | 4 | 15,554 | 0.9% | 1.9% | 3.90 | 6.36 | 8.54 | 11.54 | 64.8 | 1.01 | 83 → 157 → 126 | 0.00% | 0.16 |
| ultimate-express@node24-docker | 6 | 14,963 | 5.6% | 1.8% | 3.98 | 7.02 | 9.21 | 13.33 | 74.1 | 1.11 | 102 → 142 → 139 | 0.00% | 0.16 |
| nestjs-fastify@bun-docker | 4 | 14,539 | 1.4% | 1.6% | 4.18 | 6.71 | 8.93 | 11.92 | 69.2 | 1.01 | 85 → 160 → 129 | 0.00% | 0.16 |
| ultimate-express@node26-docker | 4 | 14,379 | 0.7% | 1.7% | 4.10 | 7.28 | 9.66 | 14.14 | 80.9 | 1.16 | 97 → 122 → 120 | 0.00% | 0.15 |
| elysia@node26-docker | 4 | 14,019 | 1.5% | 1.9% | 4.37 | 6.62 | 9.05 | 12.11 | 73.1 | 1.02 | 98 → 131 → 126 | 0.00% | 0.16 |
| express@node26-docker | 4 | 13,579 | 0.5% | 1.8% | 4.37 | 8.04 | 9.99 | 13.29 | 74.5 | 1.01 | 97 → 127 → 123 | 0.00% | 0.16 |
| elysia@node24-docker | 4 | 13,506 | 0.5% | 1.5% | 4.56 | 6.63 | 9.34 | 12.51 | 75.5 | 1.02 | 100 → 149 → 147 | 0.00% | 0.16 |
| h3@node26-docker | 4 | 13,500 | 0.9% | 1.7% | 4.53 | 6.77 | 9.35 | 12.13 | 75.8 | 1.02 | 90 → 131 → 126 | 0.00% | 0.15 |
| nestjs-node@node26-docker | 4 | 13,305 | 3.1% | 1.6% | 4.61 | 6.65 | 9.43 | 12.44 | 76.7 | 1.02 | 115 → 150 → 143 | 0.00% | 0.15 |
| nestjs-fastify@node26-docker | 4 | 13,105 | 0.9% | 1.8% | 4.67 | 6.76 | 9.52 | 12.35 | 77.8 | 1.02 | 117 → 156 → 148 | 0.00% | 0.15 |
| nestjs-express@bun-docker | 4 | 12,919 | 0.6% | 1.9% | 4.74 | 7.35 | 9.79 | 12.96 | 78.1 | 1.01 | 83 → 156 → 132 | 0.00% | 0.14 |
| hono@node26-docker | 4 | 12,855 | 0.8% | 1.7% | 4.73 | 7.22 | 9.95 | 13.22 | 80.9 | 1.04 | 94 → 143 → 134 | 0.00% | 0.14 |
| express@node24-docker | 4 | 12,789 | 0.7% | 1.8% | 4.67 | 8.46 | 10.35 | 13.21 | 79.0 | 1.01 | 97 → 138 → 136 | 0.00% | 0.15 |
| h3@node24-docker | 4 | 12,691 | 0.8% | 1.8% | 4.84 | 7.20 | 9.81 | 13.68 | 81.9 | 1.04 | 89 → 147 → 144 | 0.00% | 0.14 |
| nestjs-node@node24-docker | 4 | 12,255 | 1.4% | 1.7% | 5.05 | 7.15 | 9.90 | 12.95 | 82.7 | 1.01 | 118 → 167 → 162 | 0.00% | 0.14 |
| hono@node24-docker | 4 | 12,180 | 1.4% | 1.6% | 5.04 | 7.50 | 10.21 | 13.88 | 86.1 | 1.05 | 92 → 158 → 154 | 0.00% | 0.14 |
| nestjs-fastify@node24-docker | 4 | 11,813 | 1.6% | 1.7% | 5.21 | 7.51 | 10.28 | 13.54 | 85.7 | 1.01 | 119 → 173 → 164 | 0.00% | 0.14 |
| nestjs-express@node26-docker | 4 | 11,105 | 1.3% | 1.4% | 5.53 | 7.68 | 11.06 | 14.06 | 91.4 | 1.02 | 114 → 152 → 142 | 0.00% | 0.13 |
| nestjs-express@node24-docker | 4 | 10,445 | 0.7% | 1.6% | 5.91 | 8.02 | 11.55 | 15.00 | 97.1 | 1.01 | 117 → 166 → 161 | 0.00% | 0.13 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node26-docker -0.2% / -1.7%; uwebsockets@node24-docker -0.3% / -1.3%; bun-serve@bun-docker 0.6% / -2.0%; elysia@bun-docker -1.2% / -5.0%; hono@bun-docker -0.1% / -0.9%; node-http@bun-docker -1.2% / -1.9%; fastify@bun-docker -1.3% / -2.1%; node-http@node26-docker -1.5% / -3.0%; fastify@node26-docker -0.5% / -1.2%; h3@bun-docker -0.6% / -1.1%; fastify@node24-docker -1.3% / -1.7%; node-http@node24-docker -1.4% / -1.7%; express@bun-docker -1.6% / -2.2%; nestjs-node@bun-docker 0.6% / 1.0%; ultimate-express@node24-docker -1.1% / -3.9%; nestjs-fastify@bun-docker 0.2% / 1.5%; ultimate-express@node26-docker -1.2% / -1.5%; elysia@node26-docker -1.5% / -3.3%; express@node26-docker -1.0% / -1.3%; elysia@node24-docker -0.8% / -2.3%; h3@node26-docker -1.1% / -2.8%; nestjs-node@node26-docker -1.3% / -2.0%; nestjs-fastify@node26-docker -1.3% / -2.0%; nestjs-express@bun-docker -1.2% / -2.1%; hono@node26-docker -1.6% / -2.2%; express@node24-docker -2.0% / -2.2%; h3@node24-docker -2.1% / -3.3%; nestjs-node@node24-docker -1.7% / -2.3%; hono@node24-docker -0.6% / -0.9%; nestjs-fastify@node24-docker -0.4% / -2.1%; nestjs-express@node26-docker 0.2% / 0.9%; nestjs-express@node24-docker -0.4% / -1.9%.

## mixed-open-5k — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.09 | 0.66 | 1.28 | 2.21 | 65.5 | 0.33 | 52 → 81 → 68 | 0.00% | 9 µs |
| elysia@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.09 | 0.74 | 1.32 | 2.25 | 71.0 | 0.36 | 59 → 89 → 77 | 0.00% | 5 µs |
| elysia@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.17 | 0.77 | 1.33 | 2.76 | 96.8 | 0.48 | 98 → 136 → 136 | 0.00% | 12 µs |
| elysia@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 0.73 | 1.43 | 3.14 | 98.9 | 0.49 | 98 → 123 → 122 | 0.00% | 11 µs |
| express@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.86 | 1.46 | 2.60 | 90.3 | 0.45 | 64 → 111 → 98 | 0.00% | 13 µs |
| express@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 0.66 | 1.14 | 1.90 | 105.5 | 0.53 | 97 → 133 → 132 | 0.00% | 15 µs |
| express@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.69 | 1.22 | 2.27 | 101.5 | 0.51 | 96 → 121 → 120 | 0.00% | 12 µs |
| fastify@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.10 | 0.76 | 1.35 | 2.56 | 77.3 | 0.39 | 68 → 110 → 94 | 0.00% | 13 µs |
| fastify@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.56 | 1.08 | 1.80 | 84.5 | 0.42 | 95 → 131 → 131 | 0.00% | 11 µs |
| fastify@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.58 | 1.15 | 2.18 | 83.9 | 0.42 | 96 → 117 → 116 | 0.00% | 10 µs |
| h3@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.82 | 1.38 | 2.66 | 87.5 | 0.44 | 55 → 81 → 71 | 0.00% | 12 µs |
| h3@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 0.93 | 1.68 | 4.30 | 110.1 | 0.55 | 90 → 139 → 139 | 0.00% | 15 µs |
| h3@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.91 | 1.69 | 3.33 | 106.3 | 0.53 | 89 → 123 → 120 | 0.00% | 18 µs |
| hono@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.10 | 0.71 | 1.32 | 2.83 | 73.5 | 0.37 | 53 → 85 → 72 | 0.00% | 7 µs |
| hono@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 0.94 | 1.63 | 3.19 | 111.6 | 0.56 | 91 → 142 → 142 | 0.00% | 13 µs |
| hono@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.14 | 0.96 | 1.75 | 4.17 | 108.3 | 0.54 | 93 → 124 → 123 | 0.00% | 15 µs |
| nestjs-express@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.14 | 1.09 | 1.87 | 7.64 | 105.1 | 0.53 | 83 → 139 → 117 | 0.00% | 14 µs |
| nestjs-express@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.15 | 0.96 | 1.70 | 9.90 | 122.5 | 0.61 | 118 → 155 → 155 | 0.00% | 14 µs |
| nestjs-express@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.14 | 0.75 | 1.33 | 4.89 | 116.9 | 0.58 | 114 → 134 → 131 | 0.00% | 15 µs |
| nestjs-fastify@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 1.02 | 1.73 | 3.98 | 100.4 | 0.50 | 85 → 136 → 115 | 0.00% | 15 µs |
| nestjs-fastify@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 0.95 | 1.52 | 3.09 | 113.7 | 0.57 | 120 → 162 → 161 | 0.00% | 11 µs |
| nestjs-fastify@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.13 | 0.72 | 1.34 | 6.96 | 102.9 | 0.51 | 116 → 140 → 138 | 0.00% | 11 µs |
| nestjs-node@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 1.04 | 1.75 | 3.69 | 96.5 | 0.48 | 83 → 135 → 117 | 0.00% | 13 µs |
| nestjs-node@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.14 | 0.75 | 1.32 | 6.36 | 107.2 | 0.54 | 118 → 153 → 153 | 0.00% | 12 µs |
| nestjs-node@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.72 | 1.35 | 5.04 | 103.9 | 0.52 | 115 → 137 → 134 | 0.00% | 17 µs |
| node-http@bun-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.10 | 0.74 | 1.35 | 2.46 | 74.5 | 0.37 | 55 → 98 → 80 | 0.00% | 18 µs |
| node-http@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.61 | 1.17 | 2.77 | 87.1 | 0.44 | 89 → 121 → 121 | 0.00% | 13 µs |
| node-http@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.11 | 0.68 | 1.25 | 2.41 | 83.0 | 0.42 | 89 → 114 → 113 | 0.00% | 12 µs |
| ultimate-express@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.12 | 0.95 | 1.65 | 4.72 | 97.5 | 0.49 | 101 → 135 → 135 | 0.00% | 16 µs |
| ultimate-express@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.14 | 1.30 | 2.60 | 10.55 | 111.0 | 0.55 | 97 → 115 → 114 | 0.00% | 18 µs |
| uwebsockets@node24-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.09 | 0.56 | 1.19 | 2.10 | 63.5 | 0.32 | 80 → 110 → 110 | 0.00% | 8 µs |
| uwebsockets@node26-docker | 1 | 5,000 / 5,000 | —% / —% | 0.0% | 0.09 | 0.64 | 1.23 | 2.59 | 65.6 | 0.33 | 80 → 99 → 98 | 0.00% | 17 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker 0.0% / 0.0%; elysia@bun-docker 0.0% / 0.0%; elysia@node24-docker 0.0% / 0.0%; elysia@node26-docker 0.0% / 0.0%; express@bun-docker 0.0% / 0.0%; express@node24-docker 0.0% / 0.0%; express@node26-docker 0.0% / 0.0%; fastify@bun-docker 0.0% / 0.0%; fastify@node24-docker 0.0% / 0.0%; fastify@node26-docker 0.0% / 0.0%; h3@bun-docker 0.0% / 0.0%; h3@node24-docker 0.0% / 0.0%; h3@node26-docker 0.0% / 0.0%; hono@bun-docker 0.0% / 0.0%; hono@node24-docker 0.0% / 0.0%; hono@node26-docker 0.0% / 0.0%; nestjs-express@bun-docker 0.0% / 0.0%; nestjs-express@node24-docker 0.0% / 0.0%; nestjs-express@node26-docker 0.0% / 0.0%; nestjs-fastify@bun-docker 0.0% / 0.0%; nestjs-fastify@node24-docker 0.0% / 0.0%; nestjs-fastify@node26-docker 0.0% / 0.0%; nestjs-node@bun-docker 0.0% / 0.0%; nestjs-node@node24-docker 0.0% / 0.0%; nestjs-node@node26-docker 0.0% / 0.0%; node-http@bun-docker 0.0% / 0.0%; node-http@node24-docker 0.0% / 0.0%; node-http@node26-docker 0.0% / 0.0%; ultimate-express@node24-docker 0.0% / 0.0%; ultimate-express@node26-docker 0.0% / 0.0%; uwebsockets@node24-docker 0.0% / 0.0%; uwebsockets@node26-docker 0.0% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-docker 0.00%; elysia@bun-docker 0.00%; elysia@node24-docker 0.00%; elysia@node26-docker 0.00%; express@bun-docker 0.00%; express@node24-docker 0.00%; express@node26-docker 0.00%; fastify@bun-docker 0.00%; fastify@node24-docker 0.00%; fastify@node26-docker 0.00%; h3@bun-docker 0.00%; h3@node24-docker 0.00%; h3@node26-docker 0.00%; hono@bun-docker 0.00%; hono@node24-docker 0.00%; hono@node26-docker 0.00%; nestjs-express@bun-docker 0.02%; nestjs-express@node24-docker 0.01%; nestjs-express@node26-docker 0.00%; nestjs-fastify@bun-docker 0.00%; nestjs-fastify@node24-docker 0.00%; nestjs-fastify@node26-docker 0.07%; nestjs-node@bun-docker 0.00%; nestjs-node@node24-docker 0.00%; nestjs-node@node26-docker 0.00%; node-http@bun-docker 0.00%; node-http@node24-docker 0.00%; node-http@node26-docker 0.00%; ultimate-express@node24-docker 0.00%; ultimate-express@node26-docker 0.04%; uwebsockets@node24-docker 0.00%; uwebsockets@node26-docker 0.00%.

## mixed-open-70pct — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node26-docker | 2 | 17,733 / 17,733 | 34.0% / 1.8% | 0.0% | 0.15 | 2.37 | 8.86 | 27.11 | 47.6 | 0.84 | 79 → 102 → 99 | 0.00% | 166 µs |
| uwebsockets@node24-docker | 2 | 17,612 / 17,612 | 14.0% / 1.2% | 0.0% | 0.11 | 2.01 | 5.46 | 14.77 | 47.7 | 0.84 | 80 → 114 → 113 | 0.00% | 198 µs |
| bun-serve@bun-docker | 2 | 17,454 / 17,454 | 8.8% / 1.2% | 0.0% | 0.14 | 2.61 | 5.65 | 15.91 | 47.8 | 0.83 | 52 → 84 → 70 | 0.00% | 138 µs |
| elysia@bun-docker | 2 | 16,715 / 16,715 | 11.4% / 0.9% | 0.0% | 0.19 | 3.09 | 6.37 | 16.99 | 51.2 | 0.86 | 59 → 93 → 79 | 0.00% | 89 µs |
| hono@bun-docker | 2 | 15,034 / 15,034 | 9.7% / 1.0% | 0.0% | 0.12 | 2.41 | 5.06 | 8.85 | 56.5 | 0.85 | 53 → 88 → 71 | 0.00% | 61 µs |
| node-http@bun-docker | 2 | 14,273 / 14,273 | 1.4% / 0.2% | 0.0% | 0.13 | 2.37 | 4.71 | 11.70 | 58.4 | 0.83 | 55 → 109 → 87 | 0.00% | 65 µs |
| fastify@bun-docker | 2 | 14,063 / 14,063 | 24.5% / 3.1% | 0.0% | 0.14 | 2.49 | 5.23 | 9.98 | 59.5 | 0.84 | 68 → 126 → 108 | 0.00% | 69 µs |
| node-http@node26-docker | 2 | 12,794 / 12,794 | 11.4% / 0.5% | 0.0% | 0.12 | 1.95 | 4.45 | 8.64 | 66.8 | 0.86 | 89 → 117 → 116 | 0.00% | 49 µs |
| fastify@node26-docker | 2 | 12,762 / 12,762 | 64.9% / 3.3% | 0.0% | 0.13 | 1.49 | 5.21 | 14.79 | 63.8 | 0.81 | 95 → 123 → 119 | 0.00% | 48 µs |
| h3@bun-docker | 2 | 12,351 / 12,351 | 17.3% / 1.3% | 0.0% | 0.15 | 2.03 | 4.39 | 8.32 | 68.0 | 0.84 | 54 → 82 → 71 | 0.00% | 43 µs |
| fastify@node24-docker | 2 | 12,035 / 12,035 | 0.3% / 0.9% | 0.0% | 0.14 | 1.66 | 4.95 | 18.05 | 68.9 | 0.83 | 95 → 136 → 135 | 0.00% | 41 µs |
| node-http@node24-docker | 2 | 11,749 / 11,749 | 5.7% / 0.5% | 0.0% | 0.15 | 1.77 | 4.23 | 15.46 | 70.4 | 0.83 | 87 → 133 → 131 | 0.00% | 43 µs |
| express@bun-docker | 2 | 11,036 / 11,036 | 20.7% / 1.2% | 0.0% | 0.14 | 2.10 | 4.20 | 8.66 | 75.0 | 0.83 | 64 → 122 → 104 | 0.00% | 39 µs |
| nestjs-node@bun-docker | 2 | 10,888 / 10,888 | 4.9% / 1.9% | 0.0% | 0.16 | 2.37 | 4.82 | 9.54 | 76.1 | 0.83 | 83 → 150 → 122 | 0.00% | 37 µs |
| ultimate-express@node24-docker | 2 | 10,539 / 10,539 | 3.0% / 1.9% | 0.0% | 0.14 | 2.54 | 7.04 | 20.93 | 81.5 | 0.86 | 101 → 140 → 140 | 0.00% | 37 µs |
| nestjs-fastify@bun-docker | 2 | 10,178 / 10,178 | 18.7% / 0.8% | 0.0% | 0.18 | 2.40 | 5.17 | 12.39 | 81.2 | 0.83 | 85 → 151 → 127 | 0.00% | 36 µs |
| ultimate-express@node26-docker | 2 | 10,065 / 10,065 | 26.7% / 1.1% | 0.0% | 0.19 | 3.59 | 11.04 | 19.93 | 95.8 | 0.96 | 98 → 118 → 117 | 0.00% | 40 µs |
| elysia@node26-docker | 2 | 9,813 / 9,813 | 25.6% / 0.8% | 0.0% | 0.14 | 1.54 | 4.05 | 9.63 | 85.4 | 0.84 | 99 → 128 → 125 | 0.00% | 36 µs |
| express@node26-docker | 2 | 9,505 / 9,505 | 16.1% / 0.4% | 0.0% | 0.13 | 1.22 | 2.42 | 5.37 | 86.3 | 0.82 | 97 → 119 → 118 | 0.00% | 29 µs |
| elysia@node24-docker | 2 | 9,454 / 9,454 | 2.7% / 1.6% | 0.0% | 0.14 | 1.62 | 3.56 | 13.63 | 88.5 | 0.84 | 99 → 142 → 138 | 0.00% | 37 µs |
| h3@node26-docker | 2 | 9,450 / 9,450 | 18.4% / 0.9% | 0.0% | 0.14 | 1.65 | 5.71 | 20.76 | 87.9 | 0.83 | 90 → 128 → 126 | 0.00% | 32 µs |
| nestjs-node@node26-docker | 2 | 9,313 / 9,313 | 5.4% / 0.9% | 0.0% | 0.16 | 1.40 | 4.06 | 18.16 | 87.5 | 0.81 | 115 → 146 → 140 | 0.00% | 32 µs |
| nestjs-fastify@node26-docker | 2 | 9,173 / 9,173 | 28.9% / 0.8% | 0.0% | 0.17 | 1.53 | 5.12 | 21.26 | 88.1 | 0.81 | 116 → 153 → 146 | 0.00% | 31 µs |
| nestjs-express@bun-docker | 2 | 9,044 / 9,044 | 13.8% / 1.5% | 0.0% | 0.15 | 2.24 | 4.84 | 17.83 | 91.6 | 0.83 | 83 → 157 → 136 | 0.00% | 37 µs |
| hono@node26-docker | 2 | 8,999 / 8,999 | 2.6% / 0.4% | 0.0% | 0.17 | 2.39 | 7.71 | 18.24 | 94.3 | 0.85 | 93 → 135 → 127 | 0.00% | 34 µs |
| express@node24-docker | 2 | 8,952 / 8,952 | 15.0% / 0.1% | 0.0% | 0.16 | 1.29 | 3.01 | 7.95 | 90.3 | 0.81 | 97 → 135 → 133 | 0.00% | 32 µs |
| h3@node24-docker | 2 | 8,884 / 8,884 | 42.5% / 0.5% | 0.0% | 0.14 | 1.90 | 7.23 | 17.64 | 94.1 | 0.84 | 89 → 145 → 141 | 0.00% | 33 µs |
| nestjs-node@node24-docker | 2 | 8,579 / 8,579 | 7.7% / 0.3% | 0.0% | 0.15 | 1.55 | 3.83 | 17.43 | 94.5 | 0.81 | 119 → 159 → 154 | 0.00% | 31 µs |
| hono@node24-docker | 2 | 8,526 / 8,526 | 12.4% / 1.6% | 0.0% | 0.17 | 1.90 | 4.57 | 10.94 | 99.3 | 0.85 | 93 → 145 → 144 | 0.00% | 32 µs |
| nestjs-fastify@node24-docker | 2 | 8,269 / 8,269 | 1.9% / 1.7% | 0.0% | 0.15 | 1.80 | 3.97 | 9.97 | 100.6 | 0.83 | 120 → 155 → 154 | 0.00% | 31 µs |
| nestjs-express@node26-docker | 2 | 7,774 / 7,774 | 6.1% / 0.2% | 0.0% | 0.16 | 1.25 | 3.55 | 22.81 | 104.2 | 0.81 | 114 → 145 → 140 | 0.00% | 27 µs |
| nestjs-express@node24-docker | 2 | 7,311 / 7,311 | 29.2% / 1.0% | 0.0% | 0.17 | 1.44 | 3.64 | 11.59 | 112.1 | 0.82 | 118 → 163 → 156 | 0.00% | 28 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node26-docker 0.0% / 0.0%; uwebsockets@node24-docker 0.0% / 0.0%; bun-serve@bun-docker 0.0% / 0.0%; elysia@bun-docker -0.0% / -0.0%; hono@bun-docker 0.0% / 0.0%; node-http@bun-docker -0.0% / -0.0%; fastify@bun-docker 0.0% / 0.0%; node-http@node26-docker -0.0% / -0.0%; fastify@node26-docker 0.0% / 0.0%; h3@bun-docker 0.0% / 0.0%; fastify@node24-docker 0.0% / 0.0%; node-http@node24-docker -0.0% / -0.0%; express@bun-docker 0.0% / 0.0%; nestjs-node@bun-docker -0.0% / -0.0%; ultimate-express@node24-docker 0.0% / 0.0%; nestjs-fastify@bun-docker 0.0% / 0.0%; ultimate-express@node26-docker 0.0% / 0.0%; elysia@node26-docker 0.0% / 0.0%; express@node26-docker -0.0% / -0.0%; elysia@node24-docker 0.0% / 0.0%; h3@node26-docker -0.0% / -0.0%; nestjs-node@node26-docker -0.0% / -0.0%; nestjs-fastify@node26-docker 0.0% / 0.0%; nestjs-express@bun-docker 0.0% / 0.0%; hono@node26-docker 0.0% / 0.0%; express@node24-docker 0.0% / 0.0%; h3@node24-docker 0.0% / 0.0%; nestjs-node@node24-docker 0.0% / 0.0%; hono@node24-docker 0.0% / 0.0%; nestjs-fastify@node24-docker -0.0% / -0.0%; nestjs-express@node26-docker 0.0% / 0.0%; nestjs-express@node24-docker 0.0% / 0.0%.

Requests that waited for a free client connection: uwebsockets@node26-docker 2.65%; uwebsockets@node24-docker 1.81%; bun-serve@bun-docker 2.60%; elysia@bun-docker 3.22%; hono@bun-docker 1.44%; node-http@bun-docker 0.98%; fastify@bun-docker 1.33%; node-http@node26-docker 0.72%; fastify@node26-docker 0.82%; h3@bun-docker 0.51%; fastify@node24-docker 0.81%; node-http@node24-docker 0.58%; express@bun-docker 0.31%; nestjs-node@bun-docker 0.52%; ultimate-express@node24-docker 1.12%; nestjs-fastify@bun-docker 0.57%; ultimate-express@node26-docker 2.13%; elysia@node26-docker 0.31%; express@node26-docker 0.01%; elysia@node24-docker 0.27%; h3@node26-docker 0.72%; nestjs-node@node26-docker 0.44%; nestjs-fastify@node26-docker 0.58%; nestjs-express@bun-docker 0.40%; hono@node26-docker 1.03%; express@node24-docker 0.15%; h3@node24-docker 0.99%; nestjs-node@node24-docker 0.32%; hono@node24-docker 0.31%; nestjs-fastify@node24-docker 0.21%; nestjs-express@node26-docker 0.43%; nestjs-express@node24-docker 0.19%.

## orders-read-closed-c64 — scenario `orders-read`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 53,132 | —% | 0.9% | 1.04 | 2.06 | 2.96 | 7.16 | 19.0 | 1.01 | 52 → 67 → 57 | 0.00% | 0.36 |
| uwebsockets@node26-docker | 1 | 51,122 | —% | 1.1% | 1.13 | 2.16 | 2.83 | 7.46 | 19.6 | 1.00 | 79 → 92 → 92 | 0.00% | 0.35 |
| elysia@bun-docker | 1 | 49,387 | —% | 1.8% | 1.11 | 2.21 | 3.52 | 7.78 | 20.4 | 1.01 | 60 → 75 → 64 | 0.00% | 0.34 |
| uwebsockets@node24-docker | 1 | 48,608 | —% | 0.9% | 1.18 | 2.27 | 3.13 | 7.99 | 20.6 | 1.00 | 81 → 89 → 89 | 0.00% | 0.35 |
| hono@bun-docker | 1 | 43,508 | —% | 2.2% | 1.27 | 2.46 | 3.52 | 7.07 | 23.1 | 1.01 | 53 → 77 → 60 | 0.00% | 0.29 |
| h3@bun-docker | 1 | 42,799 | —% | 1.3% | 1.32 | 2.51 | 3.54 | 7.05 | 23.5 | 1.01 | 55 → 76 → 62 | 0.00% | 0.29 |
| fastify@bun-docker | 1 | 41,180 | —% | 1.7% | 1.34 | 2.73 | 4.14 | 7.91 | 24.2 | 1.00 | 67 → 116 → 95 | 0.00% | 0.31 |
| node-http@bun-docker | 1 | 40,880 | —% | 1.6% | 1.36 | 2.62 | 3.86 | 8.14 | 24.5 | 1.00 | 55 → 104 → 67 | 0.00% | 0.31 |
| express@bun-docker | 1 | 33,605 | —% | 1.0% | 1.68 | 3.09 | 4.59 | 7.68 | 29.8 | 1.00 | 64 → 116 → 89 | 0.00% | 0.26 |
| fastify@node26-docker | 1 | 32,148 | —% | 0.7% | 1.84 | 2.85 | 4.26 | 7.93 | 31.1 | 1.00 | 95 → 115 → 115 | 0.00% | 0.25 |
| node-http@node26-docker | 1 | 30,759 | —% | 1.2% | 1.94 | 2.83 | 4.21 | 7.56 | 32.6 | 1.00 | 87 → 110 → 110 | 0.00% | 0.23 |
| ultimate-express@node24-docker | 1 | 30,171 | —% | 0.8% | 1.95 | 2.98 | 4.55 | 7.43 | 34.3 | 1.03 | 102 → 133 → 133 | 0.00% | 0.23 |
| nestjs-node@bun-docker | 1 | 28,954 | —% | 1.1% | 1.98 | 3.71 | 5.01 | 7.76 | 34.5 | 1.00 | 83 → 139 → 106 | 0.00% | 0.23 |
| fastify@node24-docker | 1 | 28,158 | —% | 1.2% | 2.14 | 2.87 | 4.42 | 7.62 | 35.5 | 1.00 | 96 → 129 → 129 | 0.00% | 0.23 |
| nestjs-fastify@bun-docker | 1 | 26,303 | —% | 1.0% | 2.20 | 4.05 | 5.27 | 7.97 | 37.9 | 1.00 | 86 → 144 → 131 | 0.00% | 0.22 |
| ultimate-express@node26-docker | 1 | 25,491 | —% | 1.6% | 2.06 | 4.50 | 5.98 | 8.85 | 47.3 | 1.20 | 99 → 118 → 118 | 0.00% | 0.21 |
| node-http@node24-docker | 1 | 25,236 | —% | 0.9% | 2.39 | 3.32 | 4.98 | 8.20 | 39.6 | 1.00 | 88 → 120 → 120 | 0.00% | 0.21 |
| nestjs-express@bun-docker | 1 | 23,585 | —% | 1.8% | 2.46 | 4.13 | 5.56 | 8.15 | 42.5 | 1.00 | 83 → 141 → 116 | 0.00% | 0.21 |
| h3@node26-docker | 1 | 22,598 | —% | 0.9% | 2.69 | 3.52 | 5.39 | 8.02 | 44.3 | 1.00 | 90 → 114 → 113 | 0.00% | 0.20 |
| hono@node26-docker | 1 | 21,959 | —% | 0.7% | 2.77 | 3.53 | 5.65 | 8.07 | 45.6 | 1.00 | 96 → 115 → 114 | 0.00% | 0.20 |
| h3@node24-docker | 1 | 20,887 | —% | 1.2% | 2.89 | 3.94 | 5.84 | 8.54 | 47.8 | 1.00 | 90 → 130 → 130 | 0.00% | 0.19 |
| elysia@node26-docker | 1 | 20,854 | —% | 0.8% | 2.90 | 3.95 | 5.88 | 8.50 | 47.9 | 1.00 | 98 → 122 → 117 | 0.00% | 0.20 |
| hono@node24-docker | 1 | 20,203 | —% | 0.9% | 3.00 | 4.09 | 6.05 | 9.02 | 49.4 | 1.00 | 95 → 129 → 129 | 0.00% | 0.19 |
| express@node26-docker | 1 | 19,915 | —% | 0.7% | 3.04 | 4.04 | 6.18 | 8.80 | 50.3 | 1.00 | 97 → 120 → 120 | 0.00% | 0.19 |
| elysia@node24-docker | 1 | 19,693 | —% | 2.0% | 3.07 | 4.21 | 6.19 | 8.92 | 50.7 | 1.00 | 99 → 131 → 131 | 0.00% | 0.19 |
| nestjs-fastify@node26-docker | 1 | 18,779 | —% | 1.2% | 3.21 | 4.35 | 6.62 | 8.96 | 53.3 | 1.00 | 116 → 138 → 138 | 0.00% | 0.18 |
| express@node24-docker | 1 | 18,099 | —% | 1.3% | 3.35 | 4.47 | 6.71 | 8.90 | 55.2 | 1.00 | 97 → 130 → 130 | 0.00% | 0.18 |
| nestjs-node@node26-docker | 1 | 18,002 | —% | 1.2% | 3.34 | 4.60 | 6.89 | 9.41 | 55.7 | 1.00 | 115 → 142 → 139 | 0.00% | 0.17 |
| nestjs-node@node24-docker | 1 | 17,792 | —% | 1.2% | 3.41 | 4.53 | 6.83 | 9.46 | 56.1 | 1.00 | 116 → 149 → 147 | 0.00% | 0.17 |
| nestjs-fastify@node24-docker | 1 | 16,772 | —% | 1.2% | 3.61 | 4.89 | 7.20 | 9.66 | 59.5 | 1.00 | 119 → 156 → 155 | 0.00% | 0.17 |
| nestjs-express@node26-docker | 1 | 15,041 | —% | 0.6% | 4.04 | 5.36 | 8.13 | 10.11 | 66.6 | 1.00 | 113 → 133 → 132 | 0.00% | 0.15 |
| nestjs-express@node24-docker | 1 | 14,014 | —% | 1.1% | 4.35 | 5.59 | 8.69 | 10.73 | 71.3 | 1.00 | 116 → 150 → 149 | 0.00% | 0.15 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker -1.5% / -1.5%; uwebsockets@node26-docker -0.9% / -0.9%; elysia@bun-docker -1.2% / -1.2%; uwebsockets@node24-docker 1.2% / 1.2%; hono@bun-docker -2.2% / -2.2%; h3@bun-docker 0.3% / 0.3%; fastify@bun-docker -2.3% / -2.3%; node-http@bun-docker 1.4% / 1.4%; express@bun-docker -1.5% / -1.5%; fastify@node26-docker -0.2% / -0.2%; node-http@node26-docker 1.6% / 1.6%; ultimate-express@node24-docker -0.5% / -0.5%; nestjs-node@bun-docker -0.4% / -0.4%; fastify@node24-docker 1.0% / 1.0%; nestjs-fastify@bun-docker 0.7% / 0.7%; ultimate-express@node26-docker -0.0% / -0.0%; node-http@node24-docker -0.4% / -0.4%; nestjs-express@bun-docker 3.5% / 3.5%; h3@node26-docker -0.5% / -0.5%; hono@node26-docker -0.2% / -0.2%; h3@node24-docker 1.2% / 1.2%; elysia@node26-docker -1.0% / -1.0%; hono@node24-docker -0.3% / -0.3%; express@node26-docker -0.3% / -0.3%; elysia@node24-docker -1.4% / -1.4%; nestjs-fastify@node26-docker 0.1% / 0.1%; express@node24-docker -0.8% / -0.8%; nestjs-node@node26-docker -0.3% / -0.3%; nestjs-node@node24-docker 0.2% / 0.2%; nestjs-fastify@node24-docker -1.4% / -1.4%; nestjs-express@node26-docker -0.4% / -0.4%; nestjs-express@node24-docker -1.1% / -1.1%.

## orders-write-closed-c64 — scenario `orders-write`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 33,266 | —% | 1.3% | 1.68 | 3.21 | 4.70 | 8.03 | 30.8 | 1.02 | 52 → 86 → 63 | 0.00% | 0.25 |
| elysia@bun-docker | 1 | 32,957 | —% | 2.1% | 1.69 | 3.24 | 4.68 | 7.38 | 31.0 | 1.02 | 59 → 95 → 74 | 0.00% | 0.26 |
| uwebsockets@node24-docker | 1 | 32,559 | —% | 1.7% | 1.77 | 3.10 | 4.50 | 8.02 | 32.2 | 1.05 | 80 → 118 → 117 | 0.00% | 0.26 |
| uwebsockets@node26-docker | 1 | 31,808 | —% | 1.0% | 1.80 | 3.29 | 4.53 | 8.11 | 33.8 | 1.08 | 81 → 103 → 102 | 0.00% | 0.26 |
| node-http@bun-docker | 1 | 26,444 | —% | 1.6% | 2.13 | 3.81 | 5.43 | 8.03 | 38.4 | 1.02 | 55 → 103 → 77 | 0.00% | 0.23 |
| hono@bun-docker | 1 | 25,952 | —% | 0.9% | 2.18 | 3.85 | 5.43 | 8.21 | 39.4 | 1.02 | 53 → 90 → 68 | 0.00% | 0.21 |
| fastify@bun-docker | 1 | 25,142 | —% | 1.5% | 2.27 | 4.00 | 5.95 | 8.65 | 40.3 | 1.01 | 68 → 117 → 97 | 0.00% | 0.23 |
| node-http@node26-docker | 1 | 19,301 | —% | 1.3% | 3.02 | 4.70 | 6.67 | 9.97 | 54.8 | 1.06 | 89 → 125 → 124 | 0.00% | 0.19 |
| fastify@node26-docker | 1 | 18,787 | —% | 1.4% | 3.12 | 4.83 | 6.71 | 10.08 | 56.4 | 1.06 | 95 → 126 → 125 | 0.00% | 0.19 |
| fastify@node24-docker | 1 | 17,462 | —% | 1.0% | 3.38 | 5.14 | 6.91 | 10.13 | 60.3 | 1.05 | 95 → 141 → 141 | 0.00% | 0.19 |
| node-http@node24-docker | 1 | 17,238 | —% | 0.9% | 3.47 | 5.00 | 6.99 | 10.06 | 59.9 | 1.03 | 88 → 140 → 139 | 0.00% | 0.19 |
| express@bun-docker | 1 | 16,916 | —% | 1.8% | 3.43 | 5.26 | 7.83 | 10.22 | 59.7 | 1.01 | 64 → 118 → 101 | 0.00% | 0.18 |
| nestjs-node@bun-docker | 1 | 15,895 | —% | 1.3% | 3.69 | 5.51 | 7.94 | 11.01 | 63.6 | 1.01 | 83 → 143 → 127 | 0.00% | 0.18 |
| h3@bun-docker | 1 | 15,276 | —% | 1.3% | 3.95 | 6.55 | 7.98 | 10.87 | 68.5 | 1.05 | 55 → 86 → 66 | 0.00% | 0.16 |
| nestjs-fastify@bun-docker | 1 | 14,469 | —% | 1.4% | 4.03 | 5.99 | 9.05 | 11.69 | 70.0 | 1.01 | 85 → 152 → 128 | 0.00% | 0.16 |
| elysia@node26-docker | 1 | 14,257 | —% | 0.7% | 4.17 | 5.92 | 8.64 | 11.00 | 73.5 | 1.05 | 99 → 129 → 128 | 0.00% | 0.16 |
| ultimate-express@node24-docker | 1 | 14,077 | —% | 1.4% | 3.84 | 7.89 | 9.78 | 14.51 | 84.0 | 1.18 | 101 → 138 → 138 | 0.00% | 0.16 |
| ultimate-express@node26-docker | 1 | 13,782 | —% | 2.4% | 3.98 | 6.88 | 9.58 | 14.48 | 86.2 | 1.19 | 98 → 123 → 120 | 0.00% | 0.16 |
| elysia@node24-docker | 1 | 13,255 | —% | 0.9% | 4.49 | 6.31 | 9.06 | 13.05 | 78.7 | 1.04 | 98 → 139 → 138 | 0.00% | 0.15 |
| nestjs-express@bun-docker | 1 | 12,381 | —% | 0.9% | 4.75 | 6.79 | 9.80 | 12.50 | 81.5 | 1.01 | 83 → 154 → 126 | 0.00% | 0.14 |
| express@node26-docker | 1 | 12,238 | —% | 1.4% | 4.88 | 6.89 | 10.05 | 13.50 | 85.4 | 1.04 | 96 → 129 → 123 | 0.00% | 0.14 |
| nestjs-node@node26-docker | 1 | 12,038 | —% | 1.2% | 4.94 | 7.02 | 10.38 | 13.81 | 87.4 | 1.05 | 114 → 159 → 156 | 0.00% | 0.14 |
| express@node24-docker | 1 | 11,711 | —% | 1.0% | 5.12 | 6.97 | 10.19 | 12.91 | 88.6 | 1.04 | 96 → 152 → 152 | 0.00% | 0.14 |
| nestjs-fastify@node26-docker | 1 | 11,699 | —% | 1.2% | 5.09 | 7.03 | 10.62 | 13.53 | 90.0 | 1.05 | 117 → 171 → 170 | 0.00% | 0.14 |
| nestjs-node@node24-docker | 1 | 11,196 | —% | 0.9% | 5.35 | 7.27 | 11.05 | 13.93 | 93.5 | 1.05 | 117 → 185 → 184 | 0.00% | 0.13 |
| nestjs-fastify@node24-docker | 1 | 10,917 | —% | 0.8% | 5.49 | 7.54 | 11.19 | 14.28 | 95.7 | 1.05 | 121 → 192 → 192 | 0.00% | 0.13 |
| h3@node26-docker | 1 | 10,421 | —% | 1.5% | 5.46 | 9.02 | 11.81 | 18.82 | 109.7 | 1.14 | 90 → 139 → 134 | 0.00% | 0.13 |
| h3@node24-docker | 1 | 10,155 | —% | 1.3% | 5.63 | 8.95 | 12.50 | 16.27 | 108.9 | 1.11 | 90 → 159 → 158 | 0.00% | 0.12 |
| nestjs-express@node26-docker | 1 | 9,334 | —% | 1.6% | 6.51 | 8.70 | 13.10 | 17.61 | 111.3 | 1.04 | 113 → 163 → 161 | 0.00% | 0.12 |
| nestjs-express@node24-docker | 1 | 9,263 | —% | 0.9% | 6.51 | 8.60 | 13.02 | 15.57 | 112.5 | 1.04 | 117 → 190 → 190 | 0.00% | 0.11 |
| hono@node26-docker | 1 | 7,960 | —% | 1.1% | 7.71 | 12.21 | 16.18 | 23.21 | 143.3 | 1.14 | 93 → 146 → 146 | 0.00% | 0.10 |
| hono@node24-docker | 1 | 7,842 | —% | 1.0% | 7.24 | 11.57 | 15.51 | 22.11 | 146.5 | 1.15 | 95 → 169 → 169 | 0.00% | 0.10 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker -0.2% / -0.2%; elysia@bun-docker -0.8% / -0.8%; uwebsockets@node24-docker -0.7% / -0.7%; uwebsockets@node26-docker 0.1% / 0.1%; node-http@bun-docker -0.1% / -0.1%; hono@bun-docker -0.0% / -0.0%; fastify@bun-docker -0.1% / -0.1%; node-http@node26-docker -1.2% / -1.2%; fastify@node26-docker -0.5% / -0.5%; fastify@node24-docker -0.2% / -0.2%; node-http@node24-docker -1.0% / -1.0%; express@bun-docker 0.1% / 0.1%; nestjs-node@bun-docker -1.1% / -1.1%; h3@bun-docker 0.3% / 0.3%; nestjs-fastify@bun-docker -2.5% / -2.5%; elysia@node26-docker 0.2% / 0.2%; ultimate-express@node24-docker -0.2% / -0.2%; ultimate-express@node26-docker 0.9% / 0.9%; elysia@node24-docker -0.8% / -0.8%; nestjs-express@bun-docker -0.2% / -0.2%; express@node26-docker -0.9% / -0.9%; nestjs-node@node26-docker -0.3% / -0.3%; express@node24-docker 0.9% / 0.9%; nestjs-fastify@node26-docker -0.2% / -0.2%; nestjs-node@node24-docker -1.0% / -1.0%; nestjs-fastify@node24-docker -0.4% / -0.4%; h3@node26-docker -1.0% / -1.0%; h3@node24-docker -0.2% / -0.2%; nestjs-express@node26-docker -0.7% / -0.7%; nestjs-express@node24-docker -0.4% / -0.4%; hono@node26-docker -0.5% / -0.5%; hono@node24-docker -0.5% / -0.5%.

## Validity flags

- mixed-closed-c64 / elysia@bun-docker: in-run drift -5.0% — warm-up may be insufficient

## Response equivalence (golden transcript)

| Target | Result | Identical responses | Serialisation-only byte differences |
|---|---|---|---|
| bun-serve@bun-docker | PASS | 4038/4038 | 0 |
| elysia@bun-docker | PASS | 4038/4038 | 0 |
| elysia@node24-docker | PASS | 4038/4038 | 0 |
| elysia@node26-docker | PASS | 4038/4038 | 0 |
| express@bun-docker | PASS | 4038/4038 | 0 |
| express@node24-docker | PASS | 4038/4038 | 0 |
| express@node26-docker | PASS | 4038/4038 | 0 |
| fastify@bun-docker | PASS | 4038/4038 | 0 |
| fastify@node24-docker | PASS | 4038/4038 | 0 |
| fastify@node26-docker | PASS | 4038/4038 | 0 |
| h3@bun-docker | PASS | 4038/4038 | 0 |
| h3@node24-docker | PASS | 4038/4038 | 0 |
| h3@node26-docker | PASS | 4038/4038 | 0 |
| hono@bun-docker | PASS | 4038/4038 | 0 |
| hono@node24-docker | PASS | 4038/4038 | 0 |
| hono@node26-docker | PASS | 4038/4038 | 0 |
| nestjs-express@bun-docker | PASS | 4038/4038 | 0 |
| nestjs-express@node24-docker | PASS | 4038/4038 | 0 |
| nestjs-express@node26-docker | PASS | 4038/4038 | 0 |
| nestjs-fastify@bun-docker | PASS | 4038/4038 | 0 |
| nestjs-fastify@node24-docker | PASS | 4038/4038 | 0 |
| nestjs-fastify@node26-docker | PASS | 4038/4038 | 0 |
| nestjs-node@bun-docker | PASS | 4038/4038 | 0 |
| nestjs-node@node24-docker | PASS | 4038/4038 | 0 |
| nestjs-node@node26-docker | PASS | 4038/4038 | 0 |
| node-http@bun-docker | PASS | 4038/4038 | 0 |
| node-http@node24-docker | PASS | 4038/4038 | 0 |
| node-http@node26-docker | PASS | 4038/4038 | 0 |
| ultimate-express@node24-docker | PASS | 4038/4038 | 0 |
| ultimate-express@node26-docker | PASS | 4038/4038 | 0 |
| uwebsockets@node24-docker | PASS | 4038/4038 | 0 |
| uwebsockets@node26-docker | PASS | 4038/4038 | 0 |

## Static metrics

| Backend | Framework LOC (files) | Direct deps | Framework transitive | Installed packages | Prod install | Image app layer (node24 / node26 / bun) | Build |
|---|---|---|---|---|---|---|---|
| bun-serve | 163 (6) | — | 0 | 1 | 5.9 MiB | — / — / 8.8 MiB | 123 ms |
| elysia | 211 (15) | @elysiajs/node@1.4.5, @sinclair/typebox@0.34.52, elysia@1.4.32 | 20 | 21 | 10.0 MiB | 18.9 MiB / 18.9 MiB / 18.9 MiB | 162 ms |
| express | 171 (10) | express@5.3.0 | 65 | 66 | 8.1 MiB | 14.1 MiB / 14.1 MiB / 14.1 MiB | 112 ms |
| fastify | 223 (12) | fastify@5.12.8 | 48 | 49 | 14.1 MiB | 25.5 MiB / 25.5 MiB / 25.5 MiB | 258 ms |
| h3 | 206 (11) | h3@2.0.8 | 4 | 5 | 7.0 MiB | 10.6 MiB / 10.6 MiB / 10.6 MiB | 110 ms |
| hono | 192 (15) | @hono/node-server@2.1.11, hono@4.13.23 | 2 | 3 | 7.3 MiB | 13.1 MiB / 13.1 MiB / 13.1 MiB | 207 ms |
| nestjs-express | 23 (1) + 384 shared Nest app | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-express@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 95 | 96 | 15.3 MiB | 33.5 MiB / 33.5 MiB / 33.5 MiB | 125 ms |
| nestjs-fastify | 38 (1) + 384 shared Nest app | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-fastify@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 149 | 150 | 24.1 MiB | 51.5 MiB / 51.5 MiB / 51.5 MiB | 220 ms |
| nestjs-node | 21 (1) + 384 shared Nest app | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-node@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 111 | 112 | 16.7 MiB | 36.6 MiB / 36.6 MiB / 36.6 MiB | 125 ms |
| node-http | 224 (6) | — | 0 | 1 | 5.9 MiB | 8.8 MiB / 8.8 MiB / 8.8 MiB | 101 ms |
| ultimate-express | 158 (10) | ultimate-express@2.2.4 | 62 | 63 | 101.2 MiB | 139.8 MiB / 139.8 MiB / — | 111 ms |
| uwebsockets | 281 (9) | uWebSockets.js@20.72.0 | 1 | 2 | 96.1 MiB | 130.9 MiB / 130.9 MiB / — | 98 ms |

Shared domain package (identical for all): 1176 LOC in 12 files.
