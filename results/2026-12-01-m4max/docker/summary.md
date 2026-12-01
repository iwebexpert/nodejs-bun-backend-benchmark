# Results: docker

Generated 2026-12-01T06:21:53.238Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|
| bun-serve@bun-docker | PASS | 74/74 | 729 ms |
| elysia@bun-docker | PASS | 74/74 | 740 ms |
| elysia@node24-docker | PASS | 74/74 | 749 ms |
| elysia@node26-docker | PASS | 74/74 | 757 ms |
| express@bun-docker | PASS | 74/74 | 755 ms |
| express@node24-docker | PASS | 74/74 | 751 ms |
| express@node26-docker | PASS | 74/74 | 746 ms |
| fastify@bun-docker | PASS | 74/74 | 760 ms |
| fastify@node24-docker | PASS | 74/74 | 764 ms |
| fastify@node26-docker | PASS | 74/74 | 756 ms |
| h3@bun-docker | PASS | 74/74 | 725 ms |
| h3@node24-docker | PASS | 74/74 | 745 ms |
| h3@node26-docker | PASS | 74/74 | 743 ms |
| hono@bun-docker | PASS | 74/74 | 730 ms |
| hono@node24-docker | PASS | 74/74 | 744 ms |
| hono@node26-docker | PASS | 74/74 | 757 ms |
| nestjs-express@bun-docker | PASS | 74/74 | 744 ms |
| nestjs-express@node24-docker | PASS | 74/74 | 763 ms |
| nestjs-express@node26-docker | PASS | 74/74 | 745 ms |
| nestjs-fastify@bun-docker | PASS | 74/74 | 778 ms |
| nestjs-fastify@node24-docker | PASS | 74/74 | 758 ms |
| nestjs-fastify@node26-docker | PASS | 74/74 | 748 ms |
| nestjs-node@bun-docker | PASS | 74/74 | 746 ms |
| nestjs-node@node24-docker | PASS | 74/74 | 758 ms |
| nestjs-node@node26-docker | PASS | 74/74 | 753 ms |
| node-http@bun-docker | PASS | 74/74 | 739 ms |
| node-http@node24-docker | PASS | 74/74 | 745 ms |
| node-http@node26-docker | PASS | 74/74 | 730 ms |
| ultimate-express@node24-docker | PASS | 74/74 | 750 ms |
| ultimate-express@node26-docker | PASS | 74/74 | 735 ms |
| uwebsockets@node24-docker | PASS | 74/74 | 736 ms |
| uwebsockets@node26-docker | PASS | 74/74 | 720 ms |

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|
| bun-serve@bun-docker | 5 | 98 / 100 ms | 36 ms | 54.3 MiB |
| elysia@bun-docker | 5 | 124 / 125 ms | 55 ms | 61.7 MiB |
| elysia@node24-docker | 5 | 178 / 187 ms | 108 ms | 97.0 MiB |
| elysia@node26-docker | 5 | 172 / 178 ms | 107 ms | 98.1 MiB |
| express@bun-docker | 5 | 133 / 135 ms | 66 ms | 66.2 MiB |
| express@node24-docker | 5 | 157 / 164 ms | 91 ms | 94.9 MiB |
| express@node26-docker | 5 | 147 / 149 ms | 82 ms | 96.9 MiB |
| fastify@bun-docker | 5 | 157 / 166 ms | 95 ms | 69.5 MiB |
| fastify@node24-docker | 5 | 162 / 292 ms | 97 ms | 93.5 MiB |
| fastify@node26-docker | 5 | 175 / 180 ms | 102 ms | 94.2 MiB |
| h3@bun-docker | 5 | 111 / 117 ms | 46 ms | 56.0 MiB |
| h3@node24-docker | 5 | 149 / 153 ms | 79 ms | 87.8 MiB |
| h3@node26-docker | 5 | 144 / 148 ms | 75 ms | 90.0 MiB |
| hono@bun-docker | 5 | 101 / 110 ms | 38 ms | 55.3 MiB |
| hono@node24-docker | 5 | 145 / 153 ms | 76 ms | 90.3 MiB |
| hono@node26-docker | 5 | 136 / 139 ms | 69 ms | 94.2 MiB |
| nestjs-express@bun-docker | 5 | 193 / 197 ms | 124 ms | 85.2 MiB |
| nestjs-express@node24-docker | 5 | 247 / 268 ms | 183 ms | 116.9 MiB |
| nestjs-express@node26-docker | 5 | 241 / 247 ms | 173 ms | 115.3 MiB |
| nestjs-fastify@bun-docker | 5 | 211 / 219 ms | 144 ms | 87.5 MiB |
| nestjs-fastify@node24-docker | 5 | 260 / 273 ms | 195 ms | 119.0 MiB |
| nestjs-fastify@node26-docker | 5 | 252 / 268 ms | 185 ms | 115.2 MiB |
| nestjs-node@bun-docker | 5 | 184 / 192 ms | 118 ms | 84.8 MiB |
| nestjs-node@node24-docker | 5 | 244 / 255 ms | 179 ms | 118.1 MiB |
| nestjs-node@node26-docker | 5 | 238 / 253 ms | 169 ms | 115.9 MiB |
| node-http@bun-docker | 5 | 101 / 104 ms | 39 ms | 56.9 MiB |
| node-http@node24-docker | 5 | 131 / 134 ms | 64 ms | 85.7 MiB |
| node-http@node26-docker | 5 | 125 / 131 ms | 59 ms | 88.7 MiB |
| ultimate-express@node24-docker | 5 | 145 / 152 ms | 78 ms | 100.5 MiB |
| ultimate-express@node26-docker | 5 | 141 / 143 ms | 78 ms | 98.3 MiB |
| uwebsockets@node24-docker | 5 | 121 / 121 ms | 55 ms | 79.2 MiB |
| uwebsockets@node26-docker | 5 | 117 / 123 ms | 52 ms | 79.7 MiB |

## auth-closed-c64 — scenario `auth-me`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 135,297 | —% | 0.8% | 0.40 | 0.82 | 1.73 | 4.06 | 7.4 | 1.01 | 54 → 66 → 55 | 0.00% | 0.48 |
| elysia@bun-docker | 1 | 123,178 | —% | 0.9% | 0.45 | 0.91 | 1.90 | 3.92 | 8.2 | 1.01 | 62 → 75 → 63 | 0.00% | 0.45 |
| uwebsockets@node26-docker | 1 | 120,598 | —% | 0.8% | 0.48 | 0.94 | 1.32 | 3.92 | 8.3 | 1.00 | 79 → 89 → 89 | 0.00% | 0.45 |
| h3@bun-docker | 1 | 115,202 | —% | 0.7% | 0.48 | 0.97 | 1.98 | 4.00 | 8.7 | 1.01 | 55 → 72 → 58 | 0.00% | 0.42 |
| hono@bun-docker | 1 | 114,550 | —% | 1.2% | 0.48 | 0.96 | 1.90 | 4.01 | 8.8 | 1.01 | 57 → 73 → 59 | 0.00% | 0.42 |
| uwebsockets@node24-docker | 1 | 114,470 | —% | 0.9% | 0.51 | 0.99 | 1.17 | 3.73 | 8.7 | 1.00 | 80 → 88 → 88 | 0.00% | 0.42 |
| node-http@bun-docker | 1 | 104,146 | —% | 0.8% | 0.54 | 1.07 | 1.57 | 3.97 | 9.6 | 1.00 | 58 → 100 → 90 | 0.00% | 0.40 |
| fastify@bun-docker | 1 | 101,551 | —% | 1.1% | 0.56 | 1.12 | 1.72 | 3.98 | 9.8 | 1.00 | 70 → 131 → 90 | 0.00% | 0.40 |
| express@bun-docker | 1 | 90,284 | —% | 1.5% | 0.63 | 1.23 | 1.79 | 3.90 | 11.1 | 1.00 | 66 → 121 → 90 | 0.00% | 0.36 |
| fastify@node26-docker | 1 | 82,866 | —% | 1.6% | 0.72 | 1.23 | 1.61 | 3.61 | 12.1 | 1.00 | 96 → 114 → 114 | 0.00% | 0.33 |
| node-http@node26-docker | 1 | 82,482 | —% | 1.5% | 0.72 | 1.32 | 1.70 | 3.85 | 12.2 | 1.00 | 87 → 106 → 106 | 0.00% | 0.33 |
| nestjs-node@bun-docker | 1 | 81,297 | —% | 1.5% | 0.71 | 1.38 | 2.05 | 3.89 | 12.3 | 1.00 | 86 → 149 → 109 | 0.00% | 0.32 |
| fastify@node24-docker | 1 | 77,571 | —% | 1.4% | 0.77 | 1.24 | 1.70 | 3.67 | 12.9 | 1.00 | 93 → 125 → 125 | 0.00% | 0.30 |
| node-http@node24-docker | 1 | 76,668 | —% | 1.3% | 0.78 | 1.35 | 1.82 | 3.88 | 13.1 | 1.00 | 85 → 116 → 116 | 0.00% | 0.30 |
| nestjs-fastify@bun-docker | 1 | 76,461 | —% | 1.4% | 0.75 | 1.47 | 2.21 | 3.94 | 13.1 | 1.00 | 88 → 151 → 128 | 0.00% | 0.30 |
| ultimate-express@node26-docker | 1 | 73,539 | —% | 1.3% | 0.73 | 1.69 | 2.24 | 4.04 | 17.0 | 1.25 | 97 → 119 → 118 | 0.00% | 0.29 |
| nestjs-express@bun-docker | 1 | 71,941 | —% | 1.1% | 0.80 | 1.53 | 2.27 | 3.91 | 13.9 | 1.00 | 86 → 159 → 117 | 0.00% | 0.28 |
| h3@node26-docker | 1 | 71,822 | —% | 1.9% | 0.84 | 1.18 | 1.81 | 3.54 | 14.0 | 1.00 | 90 → 115 → 115 | 0.00% | 0.28 |
| ultimate-express@node24-docker | 1 | 71,800 | —% | 0.9% | 0.75 | 1.98 | 2.85 | 4.12 | 17.4 | 1.25 | 101 → 137 → 137 | 0.00% | 0.28 |
| hono@node26-docker | 1 | 71,587 | —% | 1.2% | 0.84 | 1.20 | 1.91 | 3.83 | 14.0 | 1.00 | 93 → 114 → 114 | 0.00% | 0.27 |
| elysia@node26-docker | 1 | 69,245 | —% | 2.2% | 0.87 | 1.16 | 1.90 | 3.67 | 14.5 | 1.00 | 98 → 117 → 117 | 0.00% | 0.26 |
| h3@node24-docker | 1 | 67,022 | —% | 1.6% | 0.90 | 1.24 | 1.95 | 3.64 | 14.9 | 1.00 | 88 → 129 → 129 | 0.00% | 0.26 |
| express@node26-docker | 1 | 65,887 | —% | 1.5% | 0.92 | 1.19 | 2.04 | 4.01 | 15.2 | 1.00 | 97 → 113 → 112 | 0.00% | 0.26 |
| hono@node24-docker | 1 | 65,552 | —% | 1.1% | 0.93 | 1.20 | 2.00 | 3.74 | 15.3 | 1.00 | 94 → 129 → 129 | 0.00% | 0.25 |
| elysia@node24-docker | 1 | 64,595 | —% | 1.4% | 0.94 | 1.27 | 2.09 | 3.90 | 15.5 | 1.00 | 98 → 129 → 129 | 0.00% | 0.25 |
| express@node24-docker | 1 | 59,927 | —% | 1.5% | 1.01 | 1.33 | 2.17 | 3.92 | 16.7 | 1.00 | 95 → 126 → 126 | 0.00% | 0.24 |
| nestjs-node@node26-docker | 1 | 58,822 | —% | 1.6% | 1.03 | 1.36 | 2.20 | 3.74 | 17.1 | 1.01 | 113 → 152 → 141 | 0.00% | 0.24 |
| nestjs-fastify@node26-docker | 1 | 57,433 | —% | 2.2% | 1.06 | 1.35 | 2.25 | 3.73 | 17.5 | 1.00 | 116 → 141 → 140 | 0.00% | 0.23 |
| nestjs-node@node24-docker | 1 | 54,725 | —% | 1.4% | 1.10 | 1.48 | 2.39 | 4.01 | 18.4 | 1.01 | 119 → 166 → 166 | 0.00% | 0.22 |
| nestjs-fastify@node24-docker | 1 | 53,973 | —% | 1.5% | 1.12 | 1.49 | 2.50 | 4.22 | 18.5 | 1.00 | 119 → 156 → 156 | 0.00% | 0.23 |
| nestjs-express@node26-docker | 1 | 48,452 | —% | 1.5% | 1.25 | 1.59 | 2.71 | 4.40 | 20.7 | 1.00 | 115 → 136 → 135 | 0.00% | 0.21 |
| nestjs-express@node24-docker | 1 | 45,567 | —% | 1.9% | 1.34 | 1.67 | 2.85 | 4.04 | 21.9 | 1.00 | 116 → 149 → 149 | 0.00% | 0.21 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker -0.9% / -0.9%; elysia@bun-docker -0.1% / -0.1%; uwebsockets@node26-docker -1.1% / -1.1%; h3@bun-docker -0.3% / -0.3%; hono@bun-docker 1.2% / 1.2%; uwebsockets@node24-docker -0.8% / -0.8%; node-http@bun-docker 0.6% / 0.6%; fastify@bun-docker -0.1% / -0.1%; express@bun-docker 1.9% / 1.9%; fastify@node26-docker -1.3% / -1.3%; node-http@node26-docker 1.0% / 1.0%; nestjs-node@bun-docker -1.0% / -1.0%; fastify@node24-docker -0.5% / -0.5%; node-http@node24-docker -1.0% / -1.0%; nestjs-fastify@bun-docker -1.8% / -1.8%; ultimate-express@node26-docker -1.2% / -1.2%; nestjs-express@bun-docker 0.6% / 0.6%; h3@node26-docker -0.6% / -0.6%; ultimate-express@node24-docker 0.3% / 0.3%; hono@node26-docker -0.0% / -0.0%; elysia@node26-docker -0.2% / -0.2%; h3@node24-docker -0.2% / -0.2%; express@node26-docker -0.3% / -0.3%; hono@node24-docker -0.4% / -0.4%; elysia@node24-docker -1.0% / -1.0%; express@node24-docker 1.1% / 1.1%; nestjs-node@node26-docker 1.4% / 1.4%; nestjs-fastify@node26-docker 0.1% / 0.1%; nestjs-node@node24-docker 0.8% / 0.8%; nestjs-fastify@node24-docker -1.2% / -1.2%; nestjs-express@node26-docker 1.4% / 1.4%; nestjs-express@node24-docker 2.0% / 2.0%.

## catalog-closed-c64 — scenario `catalog`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node26-docker | 1 | 54,990 | —% | 2.4% | 1.11 | 1.52 | 2.36 | 3.13 | 18.1 | 1.00 | 80 → 92 → 92 | 0.00% | 0.23 |
| elysia@bun-docker | 1 | 54,902 | —% | 1.4% | 1.09 | 1.91 | 2.58 | 3.98 | 18.3 | 1.00 | 62 → 80 → 62 | 0.00% | 0.23 |
| bun-serve@bun-docker | 1 | 54,882 | —% | 0.7% | 1.09 | 1.93 | 2.56 | 3.96 | 18.2 | 1.00 | 54 → 74 → 57 | 0.00% | 0.23 |
| uwebsockets@node24-docker | 1 | 53,818 | —% | 0.9% | 1.14 | 1.70 | 2.50 | 3.86 | 18.5 | 1.00 | 78 → 89 → 89 | 0.00% | 0.24 |
| h3@bun-docker | 1 | 50,567 | —% | 1.1% | 1.19 | 1.83 | 2.67 | 3.82 | 19.8 | 1.00 | 55 → 78 → 61 | 0.00% | 0.21 |
| hono@bun-docker | 1 | 50,518 | —% | 1.5% | 1.19 | 1.86 | 2.65 | 3.60 | 19.8 | 1.00 | 56 → 77 → 60 | 0.00% | 0.21 |
| fastify@bun-docker | 1 | 49,546 | —% | 1.2% | 1.22 | 1.91 | 2.76 | 4.12 | 20.1 | 1.00 | 69 → 116 → 89 | 0.00% | 0.22 |
| node-http@bun-docker | 1 | 48,838 | —% | 1.1% | 1.23 | 1.92 | 2.81 | 4.04 | 20.5 | 1.00 | 57 → 92 → 75 | 0.00% | 0.22 |
| node-http@node26-docker | 1 | 46,265 | —% | 1.7% | 1.33 | 1.71 | 2.81 | 3.88 | 21.6 | 1.00 | 88 → 109 → 109 | 0.00% | 0.21 |
| fastify@node26-docker | 1 | 45,864 | —% | 2.4% | 1.35 | 1.71 | 2.83 | 3.89 | 21.8 | 1.00 | 94 → 117 → 117 | 0.00% | 0.22 |
| ultimate-express@node24-docker | 1 | 43,845 | —% | 1.2% | 1.41 | 1.80 | 2.95 | 3.88 | 22.7 | 1.00 | 101 → 138 → 137 | 0.00% | 0.21 |
| nestjs-node@bun-docker | 1 | 43,672 | —% | 1.4% | 1.39 | 2.08 | 3.03 | 4.18 | 22.9 | 1.00 | 85 → 131 → 106 | 0.00% | 0.20 |
| fastify@node24-docker | 1 | 43,629 | —% | 1.0% | 1.42 | 1.78 | 2.96 | 4.04 | 22.9 | 1.00 | 92 → 119 → 119 | 0.00% | 0.21 |
| express@bun-docker | 1 | 43,094 | —% | 1.7% | 1.40 | 2.04 | 3.08 | 4.12 | 23.2 | 1.00 | 67 → 106 → 87 | 0.00% | 0.20 |
| nestjs-fastify@bun-docker | 1 | 42,065 | —% | 1.8% | 1.44 | 2.15 | 3.05 | 4.05 | 23.7 | 1.00 | 88 → 139 → 106 | 0.00% | 0.19 |
| node-http@node24-docker | 1 | 41,466 | —% | 1.8% | 1.49 | 1.91 | 3.13 | 4.12 | 24.1 | 1.00 | 86 → 120 → 120 | 0.00% | 0.20 |
| elysia@node26-docker | 1 | 41,280 | —% | 1.2% | 1.50 | 1.90 | 3.13 | 4.29 | 24.2 | 1.00 | 98 → 117 → 117 | 0.00% | 0.20 |
| h3@node26-docker | 1 | 41,248 | —% | 1.7% | 1.50 | 1.88 | 3.13 | 4.19 | 24.2 | 1.00 | 91 → 117 → 117 | 0.00% | 0.20 |
| elysia@node24-docker | 1 | 41,062 | —% | 0.7% | 1.51 | 1.87 | 3.12 | 4.05 | 24.3 | 1.00 | 97 → 129 → 129 | 0.00% | 0.20 |
| ultimate-express@node26-docker | 1 | 39,678 | —% | 1.5% | 1.46 | 2.62 | 3.60 | 5.16 | 29.5 | 1.17 | 98 → 117 → 116 | 0.00% | 0.19 |
| h3@node24-docker | 1 | 39,458 | —% | 0.8% | 1.57 | 1.94 | 3.24 | 4.35 | 25.3 | 1.00 | 88 → 131 → 131 | 0.00% | 0.19 |
| hono@node26-docker | 1 | 39,089 | —% | 1.3% | 1.58 | 1.98 | 3.29 | 4.40 | 25.6 | 1.00 | 92 → 115 → 115 | 0.00% | 0.19 |
| nestjs-express@bun-docker | 1 | 39,064 | —% | 1.2% | 1.55 | 2.29 | 3.32 | 4.48 | 25.6 | 1.00 | 85 → 145 → 121 | 0.00% | 0.19 |
| hono@node24-docker | 1 | 38,577 | —% | 1.0% | 1.61 | 1.95 | 3.25 | 3.86 | 25.9 | 1.00 | 94 → 130 → 130 | 0.00% | 0.18 |
| nestjs-fastify@node26-docker | 1 | 38,415 | —% | 1.1% | 1.61 | 2.00 | 3.34 | 4.37 | 26.1 | 1.00 | 117 → 140 → 140 | 0.00% | 0.19 |
| nestjs-node@node26-docker | 1 | 38,297 | —% | 1.6% | 1.62 | 1.97 | 3.31 | 4.04 | 26.1 | 1.00 | 114 → 133 → 132 | 0.00% | 0.19 |
| express@node26-docker | 1 | 37,325 | —% | 1.1% | 1.66 | 2.01 | 3.39 | 4.26 | 26.8 | 1.00 | 97 → 121 → 121 | 0.00% | 0.19 |
| nestjs-fastify@node24-docker | 1 | 36,637 | —% | 1.8% | 1.69 | 2.08 | 3.41 | 4.19 | 27.3 | 1.00 | 120 → 157 → 157 | 0.00% | 0.18 |
| express@node24-docker | 1 | 35,928 | —% | 1.2% | 1.73 | 2.10 | 3.51 | 4.45 | 27.8 | 1.00 | 95 → 135 → 135 | 0.00% | 0.18 |
| nestjs-node@node24-docker | 1 | 33,989 | —% | 0.8% | 1.83 | 2.23 | 3.69 | 4.40 | 29.4 | 1.00 | 118 → 147 → 147 | 0.00% | 0.17 |
| nestjs-express@node26-docker | 1 | 33,124 | —% | 1.5% | 1.87 | 2.28 | 3.77 | 4.51 | 30.3 | 1.00 | 115 → 137 → 135 | 0.00% | 0.17 |
| nestjs-express@node24-docker | 1 | 30,237 | —% | 0.8% | 2.06 | 2.44 | 4.11 | 4.99 | 33.0 | 1.00 | 117 → 150 → 150 | 0.00% | 0.16 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node26-docker -1.2% / -1.2%; elysia@bun-docker -0.2% / -0.2%; bun-serve@bun-docker -0.4% / -0.4%; uwebsockets@node24-docker -0.6% / -0.6%; h3@bun-docker -0.1% / -0.1%; hono@bun-docker 1.2% / 1.2%; fastify@bun-docker 0.3% / 0.3%; node-http@bun-docker 0.8% / 0.8%; node-http@node26-docker 0.6% / 0.6%; fastify@node26-docker 4.6% / 4.6%; ultimate-express@node24-docker 0.7% / 0.7%; nestjs-node@bun-docker 1.5% / 1.5%; fastify@node24-docker 0.2% / 0.2%; express@bun-docker -1.1% / -1.1%; nestjs-fastify@bun-docker 1.9% / 1.9%; node-http@node24-docker 1.4% / 1.4%; elysia@node26-docker -0.3% / -0.3%; h3@node26-docker 2.5% / 2.5%; elysia@node24-docker -0.4% / -0.4%; ultimate-express@node26-docker -0.1% / -0.1%; h3@node24-docker 0.7% / 0.7%; hono@node26-docker -0.1% / -0.1%; nestjs-express@bun-docker 0.5% / 0.5%; hono@node24-docker 0.0% / 0.0%; nestjs-fastify@node26-docker 0.6% / 0.6%; nestjs-node@node26-docker 0.8% / 0.8%; express@node26-docker 0.7% / 0.7%; nestjs-fastify@node24-docker -2.8% / -2.8%; express@node24-docker -1.0% / -1.0%; nestjs-node@node24-docker -0.2% / -0.2%; nestjs-express@node26-docker -0.5% / -0.5%; nestjs-express@node24-docker 0.2% / 0.2%.

## health-closed-c64 — scenario `health`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| uwebsockets@node26-docker | 1 | 260,535 | —% | 1.5% | 0.20 | 0.40 | 0.56 | 4.54 | 3.8 | 0.98 | 80 → 86 → 86 | 0.00% | 0.81 |
| uwebsockets@node24-docker | 1 | 252,052 | —% | 0.7% | 0.21 | 0.42 | 0.55 | 4.02 | 3.9 | 0.99 | 79 → 84 → 84 | 0.00% | 0.79 |
| bun-serve@bun-docker | 1 | 207,069 | —% | 0.9% | 0.25 | 0.53 | 1.40 | 4.12 | 4.9 | 1.01 | 54 → 62 → 52 | 0.00% | 0.67 |
| elysia@bun-docker | 1 | 189,696 | —% | 0.7% | 0.28 | 0.58 | 1.43 | 4.01 | 5.3 | 1.01 | 61 → 73 → 60 | 0.00% | 0.63 |
| hono@bun-docker | 1 | 174,424 | —% | 0.7% | 0.30 | 0.63 | 1.46 | 4.08 | 5.8 | 1.01 | 55 → 67 → 55 | 0.00% | 0.58 |
| h3@bun-docker | 1 | 170,375 | —% | 0.8% | 0.31 | 0.65 | 1.62 | 3.97 | 5.9 | 1.01 | 56 → 69 → 57 | 0.00% | 0.56 |
| node-http@bun-docker | 1 | 149,497 | —% | 2.0% | 0.37 | 0.74 | 1.14 | 3.96 | 6.7 | 0.99 | 57 → 89 → 70 | 0.00% | 0.53 |
| fastify@bun-docker | 1 | 147,011 | —% | 1.4% | 0.38 | 0.76 | 1.13 | 3.77 | 6.8 | 1.00 | 70 → 111 → 84 | 0.00% | 0.53 |
| ultimate-express@node24-docker | 1 | 144,810 | —% | 1.0% | 0.39 | 0.78 | 1.08 | 4.05 | 6.9 | 1.01 | 102 → 143 → 143 | 0.00% | 0.53 |
| node-http@node26-docker | 1 | 136,384 | —% | 1.0% | 0.42 | 0.83 | 1.05 | 4.02 | 7.3 | 1.00 | 89 → 106 → 106 | 0.00% | 0.49 |
| fastify@node26-docker | 1 | 135,786 | —% | 0.8% | 0.42 | 0.83 | 0.98 | 3.79 | 7.3 | 1.00 | 94 → 113 → 113 | 0.00% | 0.49 |
| fastify@node24-docker | 1 | 123,395 | —% | 0.8% | 0.48 | 0.93 | 1.07 | 3.67 | 8.1 | 1.00 | 94 → 117 → 117 | 0.00% | 0.44 |
| express@bun-docker | 1 | 122,699 | —% | 0.9% | 0.46 | 0.91 | 1.29 | 3.74 | 8.1 | 1.00 | 66 → 104 → 85 | 0.00% | 0.45 |
| node-http@node24-docker | 1 | 121,935 | —% | 1.1% | 0.48 | 0.94 | 1.17 | 3.89 | 8.2 | 0.99 | 85 → 113 → 113 | 0.00% | 0.45 |
| nestjs-node@bun-docker | 1 | 120,854 | —% | 1.2% | 0.47 | 0.94 | 1.35 | 3.75 | 8.3 | 1.00 | 85 → 131 → 109 | 0.00% | 0.43 |
| ultimate-express@node26-docker | 1 | 114,386 | —% | 0.9% | 0.42 | 1.27 | 2.33 | 4.13 | 11.6 | 1.32 | 98 → 123 → 118 | 0.00% | 0.42 |
| elysia@node26-docker | 1 | 110,402 | —% | 1.0% | 0.54 | 1.03 | 1.32 | 3.85 | 9.0 | 1.00 | 99 → 111 → 111 | 0.00% | 0.42 |
| h3@node26-docker | 1 | 109,613 | —% | 0.9% | 0.54 | 1.03 | 1.29 | 3.88 | 9.1 | 1.00 | 89 → 113 → 113 | 0.00% | 0.41 |
| hono@node26-docker | 1 | 107,858 | —% | 0.9% | 0.55 | 1.04 | 1.22 | 3.73 | 9.3 | 1.00 | 95 → 114 → 114 | 0.00% | 0.40 |
| nestjs-fastify@bun-docker | 1 | 107,623 | —% | 1.3% | 0.53 | 1.06 | 1.52 | 3.67 | 9.3 | 1.00 | 88 → 134 → 115 | 0.00% | 0.39 |
| h3@node24-docker | 1 | 102,021 | —% | 1.0% | 0.58 | 1.11 | 1.36 | 3.79 | 9.8 | 1.00 | 88 → 127 → 127 | 0.00% | 0.38 |
| nestjs-express@bun-docker | 1 | 101,663 | —% | 1.3% | 0.56 | 1.10 | 1.59 | 3.71 | 9.8 | 1.00 | 86 → 137 → 97 | 0.00% | 0.38 |
| elysia@node24-docker | 1 | 101,441 | —% | 1.3% | 0.59 | 1.12 | 1.38 | 3.81 | 9.8 | 1.00 | 98 → 120 → 120 | 0.00% | 0.38 |
| hono@node24-docker | 1 | 98,708 | —% | 1.3% | 0.61 | 1.14 | 1.33 | 3.57 | 10.1 | 1.00 | 95 → 127 → 127 | 0.00% | 0.37 |
| nestjs-fastify@node26-docker | 1 | 94,783 | —% | 0.9% | 0.63 | 1.16 | 1.47 | 3.83 | 10.5 | 1.00 | 117 → 136 → 136 | 0.00% | 0.36 |
| nestjs-node@node26-docker | 1 | 94,193 | —% | 1.6% | 0.63 | 1.16 | 1.44 | 3.73 | 10.7 | 1.01 | 112 → 144 → 134 | 0.00% | 0.35 |
| nestjs-node@node24-docker | 1 | 92,079 | —% | 1.5% | 0.65 | 1.18 | 1.45 | 3.61 | 10.8 | 1.00 | 118 → 136 → 136 | 0.00% | 0.34 |
| express@node26-docker | 1 | 91,916 | —% | 1.0% | 0.66 | 1.20 | 1.48 | 3.79 | 10.9 | 1.00 | 97 → 110 → 110 | 0.00% | 0.35 |
| nestjs-fastify@node24-docker | 1 | 86,669 | —% | 1.0% | 0.69 | 1.23 | 1.59 | 3.80 | 11.5 | 1.00 | 118 → 150 → 150 | 0.00% | 0.33 |
| express@node24-docker | 1 | 85,116 | —% | 1.1% | 0.71 | 1.17 | 1.59 | 3.75 | 11.7 | 1.00 | 95 → 120 → 120 | 0.00% | 0.33 |
| nestjs-express@node26-docker | 1 | 76,788 | —% | 1.2% | 0.79 | 1.12 | 1.78 | 3.73 | 13.0 | 1.00 | 115 → 132 → 130 | 0.00% | 0.28 |
| nestjs-express@node24-docker | 1 | 71,944 | —% | 1.0% | 0.84 | 1.08 | 1.86 | 3.85 | 13.9 | 1.00 | 116 → 143 → 143 | 0.00% | 0.27 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): uwebsockets@node26-docker 0.2% / 0.2%; uwebsockets@node24-docker -1.2% / -1.2%; bun-serve@bun-docker -0.2% / -0.2%; elysia@bun-docker -0.9% / -0.9%; hono@bun-docker 0.0% / 0.0%; h3@bun-docker -0.4% / -0.4%; node-http@bun-docker 2.6% / 2.6%; fastify@bun-docker 0.7% / 0.7%; ultimate-express@node24-docker 0.4% / 0.4%; node-http@node26-docker -0.4% / -0.4%; fastify@node26-docker -0.8% / -0.8%; fastify@node24-docker -1.0% / -1.0%; express@bun-docker -0.8% / -0.8%; node-http@node24-docker 0.8% / 0.8%; nestjs-node@bun-docker -1.1% / -1.1%; ultimate-express@node26-docker 0.3% / 0.3%; elysia@node26-docker -1.0% / -1.0%; h3@node26-docker -0.8% / -0.8%; hono@node26-docker -1.1% / -1.1%; nestjs-fastify@bun-docker 1.7% / 1.7%; h3@node24-docker -1.2% / -1.2%; nestjs-express@bun-docker 0.2% / 0.2%; elysia@node24-docker 0.9% / 0.9%; hono@node24-docker -1.2% / -1.2%; nestjs-fastify@node26-docker -0.6% / -0.6%; nestjs-node@node26-docker -2.1% / -2.1%; nestjs-node@node24-docker 1.6% / 1.6%; express@node26-docker 0.6% / 0.6%; nestjs-fastify@node24-docker -0.2% / -0.2%; express@node24-docker 0.8% / 0.8%; nestjs-express@node26-docker 0.3% / 0.3%; nestjs-express@node24-docker -0.7% / -0.7%.

## mixed-closed-c64 — scenario `mixed`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 3 | 51,348 | 0.2% | 1.2% | 1.13 | 2.16 | 3.08 | 4.37 | 19.6 | 1.01 | 54 → 89 → 69 | 0.00% | 0.22 |
| elysia@bun-docker | 3 | 49,858 | 0.7% | 1.4% | 1.17 | 2.21 | 3.11 | 4.41 | 20.2 | 1.01 | 62 → 99 → 75 | 0.00% | 0.22 |
| hono@bun-docker | 3 | 46,782 | 0.8% | 1.3% | 1.26 | 2.29 | 3.21 | 4.49 | 21.6 | 1.01 | 56 → 104 → 76 | 0.00% | 0.20 |
| uwebsockets@node26-docker | 3 | 46,478 | 0.4% | 1.6% | 1.25 | 2.41 | 3.26 | 4.45 | 21.7 | 1.01 | 80 → 104 → 101 | 0.00% | 0.20 |
| uwebsockets@node24-docker | 3 | 45,677 | 0.2% | 1.5% | 1.30 | 2.45 | 3.36 | 4.59 | 22.0 | 1.01 | 79 → 119 → 118 | 0.00% | 0.20 |
| node-http@bun-docker | 3 | 44,663 | 0.1% | 1.2% | 1.32 | 2.38 | 3.31 | 4.57 | 22.6 | 1.01 | 57 → 117 → 92 | 0.00% | 0.21 |
| fastify@bun-docker | 3 | 43,584 | 0.6% | 1.4% | 1.35 | 2.41 | 3.30 | 4.56 | 23.1 | 1.01 | 70 → 138 → 106 | 0.00% | 0.20 |
| h3@bun-docker | 3 | 39,255 | 0.2% | 1.4% | 1.53 | 2.57 | 3.58 | 4.79 | 25.8 | 1.01 | 56 → 86 → 73 | 0.00% | 0.18 |
| node-http@node26-docker | 3 | 37,835 | 1.5% | 1.5% | 1.57 | 2.74 | 3.71 | 5.01 | 26.8 | 1.01 | 89 → 125 → 120 | 0.00% | 0.18 |
| fastify@node26-docker | 3 | 37,195 | 0.3% | 1.8% | 1.60 | 2.75 | 3.70 | 5.01 | 27.3 | 1.02 | 95 → 133 → 129 | 0.00% | 0.18 |
| nestjs-node@bun-docker | 3 | 36,782 | 0.6% | 1.6% | 1.61 | 2.75 | 3.73 | 5.04 | 27.4 | 1.01 | 85 → 163 → 136 | 0.00% | 0.18 |
| node-http@node24-docker | 3 | 35,866 | 0.6% | 1.8% | 1.68 | 2.81 | 3.81 | 5.11 | 28.2 | 1.01 | 86 → 139 → 138 | 0.00% | 0.18 |
| fastify@node24-docker | 3 | 35,713 | 1.0% | 1.5% | 1.69 | 2.83 | 3.84 | 5.12 | 28.4 | 1.01 | 93 → 147 → 147 | 0.00% | 0.18 |
| nestjs-fastify@bun-docker | 3 | 35,057 | 0.2% | 1.6% | 1.69 | 2.87 | 3.86 | 5.19 | 28.7 | 1.01 | 88 → 171 → 124 | 0.00% | 0.17 |
| express@bun-docker | 3 | 33,591 | 1.1% | 1.0% | 1.73 | 3.33 | 4.24 | 5.39 | 29.9 | 1.01 | 66 → 135 → 105 | 0.00% | 0.22 |
| ultimate-express@node24-docker | 3 | 33,282 | 4.7% | 1.4% | 1.83 | 3.17 | 4.36 | 6.37 | 32.7 | 1.09 | 101 → 142 → 141 | 0.00% | 0.17 |
| elysia@node26-docker | 3 | 32,286 | 0.9% | 1.8% | 1.87 | 3.07 | 4.20 | 5.79 | 32.0 | 1.03 | 98 → 138 → 130 | 0.00% | 0.17 |
| nestjs-express@bun-docker | 3 | 32,247 | 0.8% | 1.4% | 1.85 | 3.06 | 4.11 | 5.46 | 31.2 | 1.01 | 85 → 165 → 138 | 0.00% | 0.17 |
| ultimate-express@node26-docker | 3 | 31,773 | 0.9% | 1.3% | 1.86 | 3.51 | 4.77 | 6.83 | 37.5 | 1.19 | 98 → 125 → 121 | 0.00% | 0.16 |
| elysia@node24-docker | 3 | 31,344 | 1.7% | 1.5% | 1.95 | 3.11 | 4.26 | 5.68 | 32.8 | 1.03 | 96 → 152 → 152 | 0.00% | 0.16 |
| h3@node26-docker | 3 | 31,300 | 0.8% | 1.4% | 1.93 | 3.14 | 4.25 | 5.78 | 33.1 | 1.03 | 89 → 140 → 136 | 0.00% | 0.16 |
| nestjs-node@node26-docker | 3 | 29,701 | 0.6% | 1.6% | 2.03 | 3.24 | 4.50 | 6.54 | 34.5 | 1.03 | 116 → 157 → 150 | 0.00% | 0.16 |
| h3@node24-docker | 3 | 29,664 | 0.6% | 1.9% | 2.07 | 3.30 | 4.58 | 6.42 | 35.6 | 1.06 | 88 → 158 → 154 | 0.00% | 0.15 |
| hono@node26-docker | 3 | 29,418 | 1.2% | 1.7% | 2.04 | 3.34 | 4.76 | 7.00 | 35.5 | 1.05 | 94 → 157 → 152 | 0.00% | 0.15 |
| nestjs-fastify@node26-docker | 3 | 29,303 | 1.1% | 1.4% | 2.06 | 3.29 | 4.62 | 6.61 | 35.1 | 1.03 | 116 → 168 → 158 | 0.00% | 0.16 |
| hono@node24-docker | 3 | 28,416 | 0.1% | 1.5% | 2.15 | 3.46 | 4.88 | 6.78 | 37.6 | 1.07 | 91 → 167 → 163 | 0.00% | 0.15 |
| nestjs-node@node24-docker | 3 | 28,042 | 2.4% | 1.7% | 2.17 | 3.39 | 4.64 | 6.31 | 36.4 | 1.02 | 118 → 181 → 178 | 0.00% | 0.15 |
| express@node26-docker | 3 | 27,661 | 0.8% | 1.1% | 2.14 | 3.99 | 4.98 | 6.22 | 36.7 | 1.01 | 97 → 133 → 129 | 0.00% | 0.19 |
| nestjs-fastify@node24-docker | 3 | 27,442 | 2.1% | 1.4% | 2.24 | 3.33 | 4.62 | 6.27 | 37.2 | 1.02 | 120 → 185 → 181 | 0.00% | 0.15 |
| nestjs-express@node26-docker | 3 | 26,474 | 1.5% | 1.2% | 2.29 | 3.46 | 4.82 | 6.58 | 38.7 | 1.02 | 114 → 161 → 153 | 0.00% | 0.14 |
| express@node24-docker | 3 | 25,760 | 1.7% | 1.1% | 2.30 | 4.25 | 5.24 | 6.45 | 39.3 | 1.01 | 94 → 145 → 143 | 0.00% | 0.18 |
| nestjs-express@node24-docker | 5 | 24,449 | 0.8% | 1.2% | 2.50 | 3.65 | 5.11 | 6.73 | 41.8 | 1.02 | 115 → 176 → 172 | 0.00% | 0.14 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker 0.3% / 1.3%; elysia@bun-docker 0.2% / -0.7%; hono@bun-docker -0.1% / 0.6%; uwebsockets@node26-docker -0.8% / -1.0%; uwebsockets@node24-docker 0.5% / -0.9%; node-http@bun-docker -0.3% / -0.4%; fastify@bun-docker -1.1% / -1.3%; h3@bun-docker 0.7% / 0.9%; node-http@node26-docker -1.1% / -3.0%; fastify@node26-docker -0.6% / -1.8%; nestjs-node@bun-docker -0.9% / -1.6%; node-http@node24-docker -0.1% / 0.7%; fastify@node24-docker -1.5% / -1.7%; nestjs-fastify@bun-docker -0.1% / -1.2%; express@bun-docker -0.6% / -0.9%; ultimate-express@node24-docker -0.5% / -1.0%; elysia@node26-docker 0.0% / -2.8%; nestjs-express@bun-docker -0.5% / 0.6%; ultimate-express@node26-docker -0.6% / -1.4%; elysia@node24-docker -0.6% / -0.9%; h3@node26-docker 0.4% / 2.0%; nestjs-node@node26-docker 0.2% / 0.7%; h3@node24-docker -1.9% / -2.0%; hono@node26-docker 0.3% / -1.0%; nestjs-fastify@node26-docker -0.8% / -0.8%; hono@node24-docker -0.2% / 2.1%; nestjs-node@node24-docker -0.1% / -1.7%; express@node26-docker -0.1% / -0.8%; nestjs-fastify@node24-docker -1.1% / -2.8%; nestjs-express@node26-docker -0.7% / -1.1%; express@node24-docker -0.0% / -1.2%; nestjs-express@node24-docker -0.5% / -5.3%.

## mixed-open-5k — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 2 | 5,000 / 5,000 | 4.0% / 0.1% | 0.0% | 0.05 | 0.11 | 0.47 | 0.83 | 37.8 | 0.19 | 54 → 83 → 71 | 0.00% | 4 µs |
| elysia@bun-docker | 2 | 5,000 / 5,000 | 1.3% / 0.2% | 0.0% | 0.05 | 0.12 | 0.48 | 0.81 | 39.4 | 0.20 | 62 → 92 → 78 | 0.00% | 4 µs |
| elysia@node24-docker | 2 | 5,000 / 5,000 | 1.2% / 6.0% | 0.0% | 0.07 | 0.15 | 0.67 | 0.93 | 48.5 | 0.24 | 97 → 136 → 136 | 0.00% | 4 µs |
| elysia@node26-docker | 2 | 5,000 / 5,000 | 0.1% / 1.7% | 0.0% | 0.07 | 0.16 | 0.67 | 0.94 | 54.3 | 0.27 | 97 → 121 → 121 | 0.00% | 8 µs |
| express@bun-docker | 2 | 5,000 / 5,000 | 1.9% / 0.3% | 0.0% | 0.06 | 0.14 | 0.53 | 1.55 | 48.0 | 0.24 | 67 → 115 → 97 | 0.00% | 5 µs |
| express@node24-docker | 2 | 5,000 / 5,000 | 0.6% / 0.3% | 0.0% | 0.07 | 0.14 | 0.62 | 0.82 | 55.9 | 0.28 | 95 → 126 → 125 | 0.00% | 4 µs |
| express@node26-docker | 2 | 5,000 / 5,000 | 0.3% / 0.8% | 0.0% | 0.07 | 0.14 | 0.63 | 0.86 | 54.8 | 0.27 | 95 → 119 → 117 | 0.00% | 5 µs |
| fastify@bun-docker | 2 | 5,000 / 5,000 | 2.0% / 3.1% | 0.0% | 0.06 | 0.13 | 0.52 | 0.91 | 42.3 | 0.21 | 70 → 111 → 96 | 0.00% | 4 µs |
| fastify@node24-docker | 2 | 5,000 / 5,000 | 0.0% / 0.2% | 0.0% | 0.06 | 0.13 | 0.61 | 0.78 | 47.9 | 0.24 | 93 → 128 → 125 | 0.00% | 11 µs |
| fastify@node26-docker | 2 | 5,000 / 5,000 | 1.5% / 1.0% | 0.0% | 0.06 | 0.13 | 0.63 | 0.86 | 47.4 | 0.24 | 94 → 116 → 114 | 0.00% | 4 µs |
| h3@bun-docker | 2 | 5,000 / 5,000 | 0.4% / 0.9% | 0.0% | 0.06 | 0.17 | 0.52 | 0.92 | 44.0 | 0.22 | 56 → 86 → 73 | 0.00% | 4 µs |
| h3@node24-docker | 2 | 5,000 / 5,000 | 2.3% / 5.3% | 0.0% | 0.07 | 0.16 | 0.69 | 0.97 | 54.8 | 0.27 | 88 → 134 → 132 | 0.00% | 6 µs |
| h3@node26-docker | 2 | 5,000 / 5,000 | 0.1% / 0.1% | 0.0% | 0.07 | 0.16 | 0.69 | 1.03 | 54.7 | 0.27 | 90 → 124 → 121 | 0.00% | 4 µs |
| hono@bun-docker | 2 | 5,000 / 5,000 | 3.4% / 0.3% | 0.0% | 0.06 | 0.12 | 0.48 | 0.89 | 41.2 | 0.21 | 56 → 97 → 74 | 0.00% | 9 µs |
| hono@node24-docker | 2 | 5,000 / 5,000 | 0.8% / 1.5% | 0.0% | 0.07 | 0.19 | 0.71 | 1.12 | 57.4 | 0.29 | 93 → 142 → 139 | 0.00% | 4 µs |
| hono@node26-docker | 2 | 5,000 / 5,000 | 0.6% / 2.1% | 0.0% | 0.07 | 0.19 | 0.72 | 1.75 | 57.7 | 0.29 | 95 → 125 → 123 | 0.00% | 6 µs |
| nestjs-express@bun-docker | 2 | 5,000 / 5,000 | 2.3% / 0.5% | 0.0% | 0.07 | 0.15 | 0.57 | 1.09 | 53.5 | 0.27 | 85 → 139 → 117 | 0.00% | 4 µs |
| nestjs-express@node24-docker | 2 | 5,000 / 5,000 | 7.2% / 0.4% | 0.0% | 0.08 | 0.19 | 0.73 | 1.03 | 63.1 | 0.32 | 118 → 147 → 147 | 0.00% | 8 µs |
| nestjs-express@node26-docker | 2 | 5,000 / 5,000 | 2.9% / 5.1% | 0.0% | 0.08 | 0.16 | 0.64 | 0.90 | 59.5 | 0.30 | 114 → 140 → 136 | 0.00% | 4 µs |
| nestjs-fastify@bun-docker | 2 | 5,000 / 5,000 | 1.3% / 4.1% | 0.0% | 0.06 | 0.14 | 0.58 | 1.05 | 49.8 | 0.25 | 88 → 139 → 120 | 0.00% | 4 µs |
| nestjs-fastify@node24-docker | 2 | 5,000 / 5,000 | 7.2% / 2.3% | 0.0% | 0.07 | 0.16 | 0.66 | 0.97 | 58.1 | 0.29 | 119 → 150 → 149 | 0.00% | 4 µs |
| nestjs-fastify@node26-docker | 2 | 5,000 / 5,000 | 3.9% / 3.6% | 0.0% | 0.07 | 0.16 | 0.68 | 1.08 | 55.7 | 0.28 | 115 → 142 → 140 | 0.00% | 5 µs |
| nestjs-node@bun-docker | 2 | 5,000 / 5,000 | 0.5% / 0.8% | 0.0% | 0.06 | 0.14 | 0.55 | 1.03 | 49.1 | 0.25 | 85 → 134 → 116 | 0.00% | 4 µs |
| nestjs-node@node24-docker | 2 | 5,000 / 5,000 | 13.4% / 2.7% | 0.0% | 0.07 | 0.19 | 0.74 | 1.00 | 57.4 | 0.29 | 117 → 145 → 145 | 0.00% | 4 µs |
| nestjs-node@node26-docker | 2 | 5,000 / 5,000 | 0.3% / 1.3% | 0.0% | 0.07 | 0.15 | 0.66 | 1.03 | 55.1 | 0.28 | 115 → 136 → 134 | 0.00% | 4 µs |
| node-http@bun-docker | 2 | 5,000 / 5,000 | 0.6% / 0.3% | 0.0% | 0.06 | 0.13 | 0.51 | 0.83 | 42.0 | 0.21 | 57 → 104 → 83 | 0.00% | 8 µs |
| node-http@node24-docker | 2 | 5,000 / 5,000 | 0.2% / 0.2% | 0.0% | 0.06 | 0.13 | 0.63 | 0.82 | 46.7 | 0.23 | 86 → 121 → 120 | 0.00% | 5 µs |
| node-http@node26-docker | 2 | 5,000 / 5,000 | 4.1% / 6.1% | 0.0% | 0.06 | 0.14 | 0.66 | 0.88 | 44.9 | 0.22 | 89 → 114 → 110 | 0.00% | 4 µs |
| ultimate-express@node24-docker | 2 | 5,000 / 5,000 | 29.1% / 8.0% | 0.0% | 0.07 | 0.25 | 0.88 | 1.76 | 55.9 | 0.28 | 101 → 133 → 131 | 0.00% | 5 µs |
| ultimate-express@node26-docker | 2 | 5,000 / 5,000 | 2.2% / 0.0% | 0.0% | 0.07 | 0.33 | 0.85 | 1.86 | 60.7 | 0.30 | 98 → 116 → 113 | 0.00% | 4 µs |
| uwebsockets@node24-docker | 2 | 5,000 / 5,000 | 1.2% / 1.9% | 0.0% | 0.06 | 0.12 | 0.63 | 0.87 | 38.9 | 0.19 | 79 → 111 → 110 | 0.00% | 9 µs |
| uwebsockets@node26-docker | 2 | 5,000 / 5,000 | 0.2% / 5.6% | 0.0% | 0.06 | 0.13 | 0.65 | 0.91 | 38.0 | 0.19 | 80 → 101 → 100 | 0.00% | 4 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker 0.0% / 0.0%; elysia@bun-docker 0.0% / 0.0%; elysia@node24-docker 0.0% / 0.0%; elysia@node26-docker 0.0% / 0.0%; express@bun-docker 0.0% / 0.0%; express@node24-docker 0.0% / 0.0%; express@node26-docker 0.0% / 0.0%; fastify@bun-docker 0.0% / 0.0%; fastify@node24-docker 0.0% / 0.0%; fastify@node26-docker 0.0% / 0.0%; h3@bun-docker 0.0% / 0.0%; h3@node24-docker 0.0% / 0.0%; h3@node26-docker 0.0% / 0.0%; hono@bun-docker 0.0% / 0.0%; hono@node24-docker 0.0% / 0.0%; hono@node26-docker 0.0% / 0.0%; nestjs-express@bun-docker 0.0% / 0.0%; nestjs-express@node24-docker 0.0% / 0.0%; nestjs-express@node26-docker 0.0% / 0.0%; nestjs-fastify@bun-docker 0.0% / 0.0%; nestjs-fastify@node24-docker 0.0% / 0.0%; nestjs-fastify@node26-docker 0.0% / 0.0%; nestjs-node@bun-docker 0.0% / 0.0%; nestjs-node@node24-docker 0.0% / 0.0%; nestjs-node@node26-docker 0.0% / 0.0%; node-http@bun-docker 0.0% / 0.0%; node-http@node24-docker 0.0% / 0.0%; node-http@node26-docker 0.0% / 0.0%; ultimate-express@node24-docker 0.0% / 0.0%; ultimate-express@node26-docker 0.0% / 0.0%; uwebsockets@node24-docker 0.0% / 0.0%; uwebsockets@node26-docker 0.0% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-docker 0.00%; elysia@bun-docker 0.00%; elysia@node24-docker 0.00%; elysia@node26-docker 0.00%; express@bun-docker 0.01%; express@node24-docker 0.00%; express@node26-docker 0.00%; fastify@bun-docker 0.00%; fastify@node24-docker 0.00%; fastify@node26-docker 0.00%; h3@bun-docker 0.00%; h3@node24-docker 0.00%; h3@node26-docker 0.00%; hono@bun-docker 0.00%; hono@node24-docker 0.00%; hono@node26-docker 0.00%; nestjs-express@bun-docker 0.00%; nestjs-express@node24-docker 0.00%; nestjs-express@node26-docker 0.00%; nestjs-fastify@bun-docker 0.00%; nestjs-fastify@node24-docker 0.00%; nestjs-fastify@node26-docker 0.00%; nestjs-node@bun-docker 0.00%; nestjs-node@node24-docker 0.00%; nestjs-node@node26-docker 0.00%; node-http@bun-docker 0.00%; node-http@node24-docker 0.00%; node-http@node26-docker 0.00%; ultimate-express@node24-docker 0.00%; ultimate-express@node26-docker 0.00%; uwebsockets@node24-docker 0.00%; uwebsockets@node26-docker 0.00%.

## mixed-open-70pct — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 2 | 35,944 / 35,944 | 4.1% / 0.9% | 0.0% | 0.07 | 0.88 | 1.59 | 3.31 | 23.4 | 0.84 | 54 → 88 → 70 | 0.00% | 126 µs |
| elysia@bun-docker | 2 | 34,900 / 34,900 | 1.7% / 0.0% | 0.0% | 0.06 | 0.91 | 1.75 | 5.90 | 24.1 | 0.84 | 62 → 98 → 79 | 0.00% | 100 µs |
| hono@bun-docker | 2 | 32,748 / 32,748 | 27.1% / 0.8% | 0.0% | 0.07 | 0.91 | 1.93 | 6.17 | 26.0 | 0.85 | 56 → 93 → 73 | 0.00% | 83 µs |
| uwebsockets@node26-docker | 2 | 32,535 / 32,535 | 9.8% / 0.2% | 0.0% | 0.07 | 0.88 | 1.46 | 5.00 | 25.4 | 0.83 | 81 → 103 → 101 | 0.00% | 109 µs |
| uwebsockets@node24-docker | 2 | 31,974 / 31,974 | 12.2% / 0.1% | 0.0% | 0.07 | 0.85 | 1.36 | 4.63 | 26.2 | 0.84 | 79 → 114 → 112 | 0.00% | 87 µs |
| node-http@bun-docker | 2 | 31,264 / 31,264 | 4.4% / 1.9% | 0.0% | 0.08 | 0.87 | 1.52 | 4.89 | 26.9 | 0.84 | 57 → 111 → 92 | 0.00% | 100 µs |
| fastify@bun-docker | 2 | 30,509 / 30,509 | 3.9% / 1.3% | 0.0% | 0.08 | 0.90 | 1.62 | 5.76 | 27.5 | 0.84 | 69 → 132 → 103 | 0.00% | 87 µs |
| h3@bun-docker | 2 | 27,478 / 27,478 | 0.8% / 2.7% | 0.0% | 0.08 | 0.77 | 1.53 | 6.08 | 30.8 | 0.85 | 56 → 86 → 72 | 0.00% | 39 µs |
| node-http@node26-docker | 2 | 26,485 / 26,485 | 0.5% / 1.3% | 0.0% | 0.07 | 0.79 | 1.32 | 3.99 | 31.8 | 0.84 | 89 → 122 → 120 | 0.00% | 45 µs |
| fastify@node26-docker | 2 | 26,037 / 26,037 | 4.4% / 2.3% | 0.0% | 0.08 | 0.84 | 1.36 | 6.45 | 32.5 | 0.85 | 96 → 126 → 125 | 0.00% | 42 µs |
| nestjs-node@bun-docker | 2 | 25,748 / 25,748 | 2.0% / 0.3% | 0.0% | 0.09 | 0.92 | 1.70 | 5.40 | 31.7 | 0.81 | 85 → 157 → 130 | 0.00% | 42 µs |
| node-http@node24-docker | 2 | 25,106 / 25,106 | 2.7% / 1.9% | 0.0% | 0.07 | 0.77 | 1.24 | 3.92 | 32.8 | 0.82 | 86 → 133 → 131 | 0.00% | 39 µs |
| fastify@node24-docker | 2 | 24,999 / 24,999 | 2.4% / 2.7% | 0.0% | 0.08 | 0.83 | 1.36 | 5.08 | 33.4 | 0.84 | 94 → 142 → 141 | 0.00% | 36 µs |
| nestjs-fastify@bun-docker | 2 | 24,540 / 24,540 | 11.7% / 1.1% | 0.0% | 0.08 | 1.00 | 1.81 | 5.44 | 34.3 | 0.84 | 88 → 162 → 137 | 0.00% | 35 µs |
| express@bun-docker | 2 | 23,514 / 23,514 | 5.6% / 3.0% | 0.0% | 0.06 | 0.73 | 1.30 | 3.08 | 33.6 | 0.79 | 67 → 131 → 110 | 0.00% | 29 µs |
| ultimate-express@node24-docker | 2 | 23,297 / 23,297 | 4.3% / 0.7% | 0.0% | 0.08 | 1.13 | 2.58 | 7.22 | 38.4 | 0.90 | 101 → 147 → 143 | 0.00% | 26 µs |
| elysia@node26-docker | 2 | 22,600 / 22,600 | 8.1% / 0.8% | 0.0% | 0.08 | 0.91 | 1.81 | 5.49 | 38.0 | 0.86 | 98 → 136 → 132 | 0.00% | 30 µs |
| nestjs-express@bun-docker | 2 | 22,573 / 22,573 | 10.3% / 1.9% | 0.0% | 0.07 | 0.96 | 1.78 | 7.86 | 37.0 | 0.83 | 85 → 160 → 134 | 0.00% | 27 µs |
| ultimate-express@node26-docker | 2 | 22,241 / 22,241 | 2.0% / 0.3% | 0.0% | 0.10 | 1.43 | 2.42 | 6.20 | 44.8 | 1.00 | 98 → 121 → 117 | 0.00% | 25 µs |
| elysia@node24-docker | 2 | 21,941 / 21,941 | 1.9% / 0.2% | 0.0% | 0.08 | 0.83 | 1.53 | 4.46 | 39.1 | 0.86 | 97 → 147 → 146 | 0.00% | 26 µs |
| h3@node26-docker | 2 | 21,910 / 21,910 | 6.0% / 1.5% | 0.0% | 0.07 | 0.84 | 1.60 | 7.49 | 39.5 | 0.86 | 89 → 133 → 131 | 0.00% | 22 µs |
| nestjs-node@node26-docker | 2 | 20,791 / 20,791 | 2.1% / 0.8% | 0.0% | 0.07 | 0.83 | 1.68 | 4.75 | 41.6 | 0.86 | 115 → 152 → 151 | 0.00% | 21 µs |
| h3@node24-docker | 2 | 20,765 / 20,765 | 12.8% / 2.0% | 0.0% | 0.09 | 0.98 | 2.05 | 6.04 | 41.6 | 0.86 | 87 → 150 → 147 | 0.00% | 19 µs |
| hono@node26-docker | 2 | 20,593 / 20,593 | 15.4% / 0.7% | 0.0% | 0.08 | 0.98 | 4.03 | 8.94 | 41.9 | 0.86 | 94 → 147 → 144 | 0.00% | 19 µs |
| nestjs-fastify@node26-docker | 2 | 20,512 / 20,512 | 25.4% / 0.7% | 0.0% | 0.08 | 0.85 | 1.76 | 4.53 | 41.9 | 0.86 | 114 → 158 → 157 | 0.00% | 21 µs |
| hono@node24-docker | 2 | 19,891 / 19,891 | 9.4% / 0.3% | 0.0% | 0.09 | 1.09 | 3.06 | 7.49 | 43.7 | 0.87 | 91 → 157 → 156 | 0.00% | 21 µs |
| nestjs-node@node24-docker | 2 | 19,629 / 19,629 | 9.4% / 1.4% | 0.0% | 0.09 | 0.87 | 1.69 | 12.03 | 42.9 | 0.84 | 117 → 166 → 164 | 0.00% | 18 µs |
| express@node26-docker | 2 | 19,363 / 19,363 | 2.4% / 0.6% | 0.0% | 0.07 | 0.66 | 1.11 | 3.67 | 41.1 | 0.80 | 97 → 126 → 125 | 0.00% | 16 µs |
| nestjs-fastify@node24-docker | 2 | 19,209 / 19,209 | 21.0% / 2.9% | 0.0% | 0.08 | 0.78 | 1.48 | 4.71 | 43.1 | 0.83 | 120 → 175 → 173 | 0.00% | 18 µs |
| nestjs-express@node26-docker | 2 | 18,532 / 18,532 | 15.1% / 1.5% | 0.0% | 0.08 | 0.74 | 1.38 | 4.23 | 45.5 | 0.84 | 113 → 155 → 148 | 0.00% | 18 µs |
| express@node24-docker | 2 | 18,032 / 18,032 | 2.0% / 0.1% | 0.0% | 0.07 | 0.62 | 1.05 | 2.80 | 42.4 | 0.77 | 96 → 140 → 139 | 0.00% | 16 µs |
| nestjs-express@node24-docker | 2 | 17,057 / 17,057 | 24.8% / 3.9% | 0.0% | 0.10 | 0.91 | 1.62 | 16.18 | 48.2 | 0.82 | 116 → 169 → 164 | 0.00% | 17 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker 0.0% / 0.0%; elysia@bun-docker 0.0% / 0.0%; hono@bun-docker -0.0% / -0.0%; uwebsockets@node26-docker 0.0% / 0.0%; uwebsockets@node24-docker -0.0% / -0.0%; node-http@bun-docker -0.0% / -0.0%; fastify@bun-docker 0.0% / 0.0%; h3@bun-docker 0.0% / 0.0%; node-http@node26-docker 0.0% / 0.0%; fastify@node26-docker 0.0% / 0.0%; nestjs-node@bun-docker 0.0% / 0.0%; node-http@node24-docker 0.0% / 0.0%; fastify@node24-docker 0.0% / 0.0%; nestjs-fastify@bun-docker 0.0% / 0.0%; express@bun-docker -0.0% / -0.0%; ultimate-express@node24-docker 0.0% / 0.0%; elysia@node26-docker 0.0% / 0.0%; nestjs-express@bun-docker 0.0% / 0.0%; ultimate-express@node26-docker 0.0% / 0.0%; elysia@node24-docker 0.0% / 0.0%; h3@node26-docker 0.0% / 0.0%; nestjs-node@node26-docker -0.0% / -0.0%; h3@node24-docker 0.0% / 0.0%; hono@node26-docker 0.0% / 0.0%; nestjs-fastify@node26-docker -0.0% / -0.0%; hono@node24-docker 0.0% / 0.0%; nestjs-node@node24-docker 0.0% / 0.0%; express@node26-docker 0.0% / 0.0%; nestjs-fastify@node24-docker 0.0% / 0.0%; nestjs-express@node26-docker 0.0% / 0.0%; express@node24-docker 0.0% / 0.0%; nestjs-express@node24-docker 0.0% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-docker 0.64%; elysia@bun-docker 0.84%; hono@bun-docker 0.84%; uwebsockets@node26-docker 0.48%; uwebsockets@node24-docker 0.34%; node-http@bun-docker 0.45%; fastify@bun-docker 0.52%; h3@bun-docker 0.36%; node-http@node26-docker 0.24%; fastify@node26-docker 0.30%; nestjs-node@bun-docker 0.47%; node-http@node24-docker 0.22%; fastify@node24-docker 0.34%; nestjs-fastify@bun-docker 0.46%; express@bun-docker 0.15%; ultimate-express@node24-docker 0.83%; elysia@node26-docker 0.49%; nestjs-express@bun-docker 0.45%; ultimate-express@node26-docker 0.43%; elysia@node24-docker 0.27%; h3@node26-docker 0.40%; nestjs-node@node26-docker 0.38%; h3@node24-docker 0.38%; hono@node26-docker 1.61%; nestjs-fastify@node26-docker 0.35%; hono@node24-docker 0.82%; nestjs-node@node24-docker 0.46%; express@node26-docker 0.12%; nestjs-fastify@node24-docker 0.28%; nestjs-express@node26-docker 0.22%; express@node24-docker 0.03%; nestjs-express@node24-docker 0.35%.

## orders-read-closed-c64 — scenario `orders-read`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 103,352 | —% | 0.7% | 0.54 | 1.08 | 1.86 | 3.79 | 9.7 | 1.01 | 53 → 70 → 57 | 0.00% | 0.41 |
| elysia@bun-docker | 1 | 98,727 | —% | 1.6% | 0.58 | 1.13 | 1.56 | 3.32 | 10.2 | 1.01 | 62 → 79 → 66 | 0.00% | 0.38 |
| uwebsockets@node26-docker | 1 | 91,497 | —% | 1.1% | 0.65 | 1.22 | 1.53 | 3.77 | 11.0 | 1.00 | 80 → 92 → 92 | 0.00% | 0.36 |
| hono@bun-docker | 1 | 88,119 | —% | 0.9% | 0.64 | 1.25 | 2.05 | 3.73 | 11.4 | 1.01 | 55 → 81 → 62 | 0.00% | 0.34 |
| uwebsockets@node24-docker | 1 | 85,762 | —% | 0.9% | 0.69 | 1.28 | 1.53 | 3.52 | 11.7 | 1.00 | 79 → 89 → 88 | 0.00% | 0.34 |
| h3@bun-docker | 1 | 85,671 | —% | 1.1% | 0.67 | 1.29 | 2.04 | 3.56 | 11.7 | 1.00 | 55 → 76 → 63 | 0.00% | 0.33 |
| node-http@bun-docker | 1 | 82,586 | —% | 1.4% | 0.69 | 1.32 | 1.84 | 3.75 | 12.1 | 1.00 | 57 → 108 → 74 | 0.00% | 0.35 |
| fastify@bun-docker | 1 | 82,151 | —% | 1.8% | 0.71 | 1.34 | 1.76 | 3.44 | 12.2 | 1.00 | 70 → 135 → 103 | 0.00% | 0.33 |
| express@bun-docker | 1 | 69,509 | —% | 1.3% | 0.83 | 1.51 | 2.12 | 3.62 | 14.4 | 1.00 | 66 → 121 → 85 | 0.00% | 0.29 |
| node-http@node26-docker | 1 | 68,302 | —% | 0.9% | 0.88 | 1.25 | 1.92 | 3.67 | 14.7 | 1.00 | 89 → 107 → 107 | 0.00% | 0.28 |
| fastify@node26-docker | 1 | 67,151 | —% | 1.9% | 0.90 | 1.25 | 1.95 | 3.62 | 14.9 | 1.00 | 95 → 117 → 117 | 0.00% | 0.27 |
| nestjs-node@bun-docker | 1 | 66,314 | —% | 1.8% | 0.88 | 1.62 | 2.25 | 3.69 | 15.1 | 1.00 | 85 → 155 → 112 | 0.00% | 0.27 |
| fastify@node24-docker | 1 | 63,965 | —% | 1.4% | 0.94 | 1.30 | 2.02 | 3.62 | 15.6 | 1.00 | 93 → 130 → 130 | 0.00% | 0.26 |
| nestjs-fastify@bun-docker | 1 | 63,040 | —% | 2.1% | 0.93 | 1.68 | 2.31 | 3.77 | 15.9 | 1.00 | 88 → 153 → 133 | 0.00% | 0.25 |
| node-http@node24-docker | 1 | 61,330 | —% | 1.5% | 0.99 | 1.32 | 2.12 | 3.65 | 16.3 | 1.00 | 87 → 121 → 121 | 0.00% | 0.25 |
| ultimate-express@node26-docker | 1 | 57,800 | —% | 1.5% | 0.94 | 1.98 | 2.79 | 4.95 | 21.4 | 1.24 | 97 → 121 → 119 | 0.00% | 0.23 |
| nestjs-express@bun-docker | 1 | 56,072 | —% | 2.7% | 1.05 | 1.79 | 2.39 | 3.65 | 17.9 | 1.00 | 85 → 156 → 125 | 0.00% | 0.24 |
| ultimate-express@node24-docker | 1 | 56,004 | —% | 0.8% | 0.97 | 2.30 | 3.03 | 4.29 | 21.8 | 1.22 | 102 → 139 → 138 | 0.00% | 0.23 |
| h3@node26-docker | 1 | 55,253 | —% | 3.3% | 1.10 | 1.39 | 2.27 | 3.27 | 18.2 | 1.00 | 89 → 119 → 119 | 0.00% | 0.23 |
| hono@node26-docker | 1 | 53,723 | —% | 1.7% | 1.13 | 1.45 | 2.42 | 3.78 | 18.7 | 1.00 | 95 → 119 → 119 | 0.00% | 0.23 |
| elysia@node26-docker | 1 | 53,105 | —% | 2.3% | 1.14 | 1.48 | 2.45 | 3.72 | 18.9 | 1.00 | 97 → 121 → 121 | 0.00% | 0.23 |
| elysia@node24-docker | 1 | 51,102 | —% | 1.8% | 1.19 | 1.52 | 2.54 | 3.86 | 19.6 | 1.00 | 96 → 133 → 132 | 0.00% | 0.23 |
| h3@node24-docker | 1 | 49,628 | —% | 1.5% | 1.23 | 1.57 | 2.65 | 4.00 | 20.2 | 1.00 | 87 → 133 → 133 | 0.00% | 0.22 |
| hono@node24-docker | 1 | 49,510 | —% | 1.9% | 1.23 | 1.57 | 2.63 | 4.04 | 20.2 | 1.00 | 89 → 131 → 131 | 0.00% | 0.22 |
| express@node26-docker | 1 | 47,615 | —% | 1.5% | 1.28 | 1.62 | 2.72 | 3.88 | 21.1 | 1.00 | 98 → 129 → 122 | 0.00% | 0.22 |
| nestjs-node@node26-docker | 1 | 47,560 | —% | 1.3% | 1.27 | 1.66 | 2.77 | 4.17 | 21.2 | 1.01 | 113 → 149 → 143 | 0.00% | 0.22 |
| nestjs-fastify@node26-docker | 1 | 46,978 | —% | 1.8% | 1.29 | 1.65 | 2.80 | 4.20 | 21.4 | 1.00 | 116 → 144 → 144 | 0.00% | 0.22 |
| nestjs-node@node24-docker | 1 | 45,729 | —% | 2.4% | 1.34 | 1.66 | 2.73 | 3.42 | 21.9 | 1.00 | 116 → 150 → 149 | 0.00% | 0.21 |
| express@node24-docker | 1 | 44,459 | —% | 2.7% | 1.38 | 1.70 | 2.85 | 3.91 | 22.5 | 1.00 | 94 → 137 → 137 | 0.00% | 0.21 |
| nestjs-fastify@node24-docker | 1 | 41,302 | —% | 2.1% | 1.48 | 1.82 | 3.00 | 3.87 | 24.2 | 1.00 | 120 → 157 → 157 | 0.00% | 0.20 |
| nestjs-express@node26-docker | 1 | 38,565 | —% | 1.3% | 1.58 | 1.96 | 3.32 | 4.47 | 26.1 | 1.00 | 113 → 149 → 139 | 0.00% | 0.19 |
| nestjs-express@node24-docker | 1 | 37,420 | —% | 1.1% | 1.63 | 2.00 | 3.39 | 4.44 | 26.7 | 1.00 | 117 → 151 → 151 | 0.00% | 0.19 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker 0.4% / 0.4%; elysia@bun-docker 0.4% / 0.4%; uwebsockets@node26-docker -0.9% / -0.9%; hono@bun-docker 0.2% / 0.2%; uwebsockets@node24-docker -0.4% / -0.4%; h3@bun-docker -1.1% / -1.1%; node-http@bun-docker 0.7% / 0.7%; fastify@bun-docker -0.1% / -0.1%; express@bun-docker -0.1% / -0.1%; node-http@node26-docker 0.8% / 0.8%; fastify@node26-docker 0.5% / 0.5%; nestjs-node@bun-docker -2.1% / -2.1%; fastify@node24-docker 0.3% / 0.3%; nestjs-fastify@bun-docker -1.6% / -1.6%; node-http@node24-docker -0.4% / -0.4%; ultimate-express@node26-docker 0.3% / 0.3%; nestjs-express@bun-docker -2.7% / -2.7%; ultimate-express@node24-docker -1.0% / -1.0%; h3@node26-docker -1.3% / -1.3%; hono@node26-docker -0.3% / -0.3%; elysia@node26-docker 2.1% / 2.1%; elysia@node24-docker 0.5% / 0.5%; h3@node24-docker -0.7% / -0.7%; hono@node24-docker -0.3% / -0.3%; express@node26-docker -0.6% / -0.6%; nestjs-node@node26-docker 0.0% / 0.0%; nestjs-fastify@node26-docker 0.4% / 0.4%; nestjs-node@node24-docker 0.8% / 0.8%; express@node24-docker -0.8% / -0.8%; nestjs-fastify@node24-docker -2.1% / -2.1%; nestjs-express@node26-docker 0.6% / 0.6%; nestjs-express@node24-docker -1.0% / -1.0%.

## orders-write-closed-c64 — scenario `orders-write`, closed model, 64 connections

| Target | n | req/s (median) | CV between runs | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen ELU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 71,979 | —% | 0.9% | 0.78 | 1.53 | 2.30 | 3.80 | 14.2 | 1.02 | 54 → 90 → 68 | 0.00% | 0.30 |
| elysia@bun-docker | 1 | 70,973 | —% | 1.4% | 0.80 | 1.55 | 2.36 | 3.65 | 14.4 | 1.03 | 62 → 99 → 74 | 0.00% | 0.29 |
| uwebsockets@node26-docker | 1 | 62,759 | —% | 1.1% | 0.93 | 1.63 | 2.32 | 4.03 | 17.2 | 1.08 | 80 → 103 → 102 | 0.00% | 0.27 |
| hono@bun-docker | 1 | 61,483 | —% | 1.2% | 0.93 | 1.72 | 2.50 | 3.69 | 16.6 | 1.02 | 56 → 95 → 71 | 0.00% | 0.26 |
| uwebsockets@node24-docker | 1 | 61,283 | —% | 1.5% | 0.96 | 1.61 | 2.39 | 4.16 | 17.2 | 1.05 | 79 → 120 → 120 | 0.00% | 0.26 |
| node-http@bun-docker | 1 | 60,902 | —% | 1.4% | 0.94 | 1.77 | 2.54 | 3.98 | 16.7 | 1.02 | 57 → 108 → 88 | 0.00% | 0.27 |
| fastify@bun-docker | 1 | 58,131 | —% | 1.5% | 0.99 | 1.84 | 2.73 | 4.02 | 17.5 | 1.02 | 70 → 124 → 106 | 0.00% | 0.25 |
| express@bun-docker | 1 | 46,021 | —% | 1.5% | 1.26 | 2.09 | 3.05 | 4.33 | 22.1 | 1.02 | 67 → 124 → 102 | 0.00% | 0.21 |
| fastify@node26-docker | 1 | 44,764 | —% | 1.9% | 1.32 | 1.93 | 3.17 | 4.46 | 24.2 | 1.08 | 96 → 139 → 137 | 0.00% | 0.22 |
| nestjs-node@bun-docker | 1 | 44,493 | —% | 1.3% | 1.30 | 2.21 | 3.27 | 4.62 | 22.8 | 1.01 | 85 → 151 → 132 | 0.00% | 0.21 |
| node-http@node26-docker | 1 | 43,958 | —% | 1.6% | 1.34 | 1.99 | 3.17 | 4.65 | 24.6 | 1.08 | 88 → 126 → 122 | 0.00% | 0.22 |
| node-http@node24-docker | 1 | 41,027 | —% | 1.3% | 1.45 | 2.04 | 3.33 | 5.84 | 25.5 | 1.05 | 86 → 139 → 139 | 0.00% | 0.21 |
| fastify@node24-docker | 1 | 40,904 | —% | 1.6% | 1.45 | 2.14 | 3.35 | 4.93 | 26.3 | 1.08 | 94 → 151 → 151 | 0.00% | 0.20 |
| nestjs-fastify@bun-docker | 1 | 40,836 | —% | 1.8% | 1.43 | 2.38 | 3.48 | 4.56 | 24.8 | 1.01 | 87 → 162 → 131 | 0.00% | 0.20 |
| ultimate-express@node26-docker | 1 | 37,430 | —% | 1.4% | 1.47 | 2.88 | 3.74 | 5.77 | 34.3 | 1.28 | 98 → 129 → 128 | 0.00% | 0.19 |
| elysia@node26-docker | 1 | 36,862 | —% | 2.1% | 1.60 | 2.29 | 3.80 | 4.99 | 29.2 | 1.08 | 99 → 141 → 137 | 0.00% | 0.19 |
| nestjs-express@bun-docker | 1 | 36,344 | —% | 2.0% | 1.61 | 2.58 | 3.79 | 5.33 | 27.8 | 1.01 | 85 → 156 → 128 | 0.00% | 0.19 |
| elysia@node24-docker | 1 | 34,657 | —% | 1.2% | 1.72 | 2.42 | 3.91 | 5.50 | 30.8 | 1.07 | 97 → 159 → 158 | 0.00% | 0.19 |
| ultimate-express@node24-docker | 1 | 34,646 | —% | 1.5% | 1.58 | 3.33 | 4.29 | 5.99 | 36.5 | 1.26 | 102 → 147 → 146 | 0.00% | 0.18 |
| h3@bun-docker | 1 | 34,163 | —% | 1.1% | 1.81 | 2.72 | 3.72 | 5.18 | 29.9 | 1.02 | 57 → 87 → 69 | 0.00% | 0.16 |
| express@node26-docker | 1 | 32,885 | —% | 1.4% | 1.82 | 2.50 | 3.98 | 5.05 | 32.5 | 1.07 | 96 → 142 → 140 | 0.00% | 0.18 |
| nestjs-node@node26-docker | 1 | 30,356 | —% | 1.1% | 1.97 | 2.85 | 4.27 | 8.20 | 35.9 | 1.09 | 113 → 177 → 170 | 0.00% | 0.17 |
| express@node24-docker | 1 | 30,108 | —% | 1.4% | 1.99 | 2.67 | 4.23 | 5.79 | 35.2 | 1.06 | 95 → 157 → 157 | 0.00% | 0.17 |
| nestjs-fastify@node24-docker | 1 | 29,972 | —% | 1.6% | 1.99 | 2.94 | 4.29 | 8.05 | 36.0 | 1.08 | 120 → 209 → 208 | 0.00% | 0.17 |
| nestjs-node@node24-docker | 1 | 29,555 | —% | 1.4% | 2.02 | 2.94 | 4.36 | 6.59 | 36.6 | 1.08 | 117 → 195 → 194 | 0.00% | 0.18 |
| nestjs-fastify@node26-docker | 1 | 29,183 | —% | 1.4% | 2.06 | 2.99 | 4.46 | 8.05 | 37.2 | 1.09 | 115 → 185 → 180 | 0.00% | 0.17 |
| h3@node26-docker | 1 | 28,349 | —% | 1.0% | 2.00 | 3.53 | 4.97 | 7.40 | 42.5 | 1.20 | 89 → 150 → 148 | 0.00% | 0.16 |
| h3@node24-docker | 1 | 27,642 | —% | 1.4% | 2.03 | 3.39 | 4.87 | 7.39 | 42.6 | 1.18 | 87 → 165 → 165 | 0.00% | 0.16 |
| nestjs-express@node26-docker | 1 | 26,063 | —% | 1.2% | 2.33 | 3.46 | 4.82 | 7.25 | 41.4 | 1.08 | 113 → 177 → 173 | 0.00% | 0.15 |
| nestjs-express@node24-docker | 1 | 25,842 | —% | 1.5% | 2.31 | 3.51 | 4.97 | 7.29 | 41.6 | 1.08 | 118 → 200 → 200 | 0.00% | 0.15 |
| hono@node26-docker | 1 | 22,423 | —% | 1.3% | 2.62 | 4.26 | 7.43 | 11.13 | 54.9 | 1.23 | 93 → 161 → 159 | 0.00% | 0.14 |
| hono@node24-docker | 1 | 21,685 | —% | 1.2% | 2.49 | 4.79 | 6.91 | 9.95 | 57.3 | 1.24 | 90 → 179 → 179 | 0.00% | 0.13 |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker -0.1% / -0.1%; elysia@bun-docker 0.2% / 0.2%; uwebsockets@node26-docker -0.7% / -0.7%; hono@bun-docker -0.0% / -0.0%; uwebsockets@node24-docker -0.6% / -0.6%; node-http@bun-docker -0.6% / -0.6%; fastify@bun-docker -1.7% / -1.7%; express@bun-docker -0.9% / -0.9%; fastify@node26-docker -2.0% / -2.0%; nestjs-node@bun-docker 1.4% / 1.4%; node-http@node26-docker -0.9% / -0.9%; node-http@node24-docker -0.5% / -0.5%; fastify@node24-docker -0.6% / -0.6%; nestjs-fastify@bun-docker 0.7% / 0.7%; ultimate-express@node26-docker -1.4% / -1.4%; elysia@node26-docker -0.1% / -0.1%; nestjs-express@bun-docker 0.0% / 0.0%; elysia@node24-docker 1.9% / 1.9%; ultimate-express@node24-docker -0.6% / -0.6%; h3@bun-docker 0.3% / 0.3%; express@node26-docker -0.2% / -0.2%; nestjs-node@node26-docker 0.1% / 0.1%; express@node24-docker 0.7% / 0.7%; nestjs-fastify@node24-docker -1.3% / -1.3%; nestjs-node@node24-docker -0.6% / -0.6%; nestjs-fastify@node26-docker 0.7% / 0.7%; h3@node26-docker -0.5% / -0.5%; h3@node24-docker -0.5% / -0.5%; nestjs-express@node26-docker -1.4% / -1.4%; nestjs-express@node24-docker -1.7% / -1.7%; hono@node26-docker -1.6% / -1.6%; hono@node24-docker -2.2% / -2.2%.

## Validity flags

- mixed-closed-c64 / nestjs-express@node24-docker: in-run drift -5.3% — warm-up may be insufficient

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
| bun-serve | 163 (6) | — | 0 | 1 | 5.9 MiB | — / — / 8.8 MiB | 70 ms |
| elysia | 211 (15) | @elysiajs/node@1.4.5, @sinclair/typebox@0.34.52, elysia@1.4.32 | 20 | 21 | 10.0 MiB | 18.9 MiB / 18.9 MiB / 18.9 MiB | 93 ms |
| express | 171 (10) | express@5.3.0 | 65 | 66 | 8.1 MiB | 14.1 MiB / 14.1 MiB / 14.1 MiB | 67 ms |
| fastify | 223 (12) | fastify@5.12.8 | 48 | 49 | 14.1 MiB | 25.5 MiB / 25.5 MiB / 25.5 MiB | 127 ms |
| h3 | 206 (11) | h3@2.0.8 | 4 | 5 | 7.0 MiB | 10.6 MiB / 10.6 MiB / 10.6 MiB | 66 ms |
| hono | 192 (15) | @hono/node-server@2.1.11, hono@4.13.23 | 2 | 3 | 7.3 MiB | 13.1 MiB / 13.1 MiB / 13.1 MiB | 109 ms |
| nestjs-express | 23 (1) + 384 shared Nest app | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-express@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 95 | 96 | 15.3 MiB | 33.5 MiB / 33.5 MiB / 33.5 MiB | 85 ms |
| nestjs-fastify | 38 (1) + 384 shared Nest app | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-fastify@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 149 | 150 | 24.1 MiB | 51.5 MiB / 51.5 MiB / 51.5 MiB | 129 ms |
| nestjs-node | 21 (1) + 384 shared Nest app | @nestjs/common@12.6.3, @nestjs/core@12.6.3, @nestjs/platform-node@12.6.3, reflect-metadata@0.2.2, rxjs@7.8.2 | 111 | 112 | 16.7 MiB | 36.6 MiB / 36.6 MiB / 36.6 MiB | 86 ms |
| node-http | 224 (6) | — | 0 | 1 | 5.9 MiB | 8.8 MiB / 8.8 MiB / 8.8 MiB | 61 ms |
| ultimate-express | 158 (10) | ultimate-express@2.2.4 | 62 | 63 | 101.2 MiB | 139.8 MiB / 139.8 MiB / — | 68 ms |
| uwebsockets | 281 (9) | uWebSockets.js@20.72.0 | 1 | 2 | 96.1 MiB | 130.9 MiB / 130.9 MiB / — | 62 ms |

Shared domain package (identical for all): 1176 LOC in 12 files.
