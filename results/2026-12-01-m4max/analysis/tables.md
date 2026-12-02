# Study tables (generated)

Source: results/2026-12-01-m4max. All values are computed from summary.json and the raw run records by bench/src/report/analyze.ts.

Main-series runs: 476; requests in measurement windows: 369,148,663; in warm-ups: 385,409,955.

### Measurement validity

Measurement groups (configuration × scenario): Docker 256, native 45. With remarks: 1 (invalid: 0).

| Environment | Scenario | Configuration | Remarks |
|---|---|---|---|
| docker | mixed-closed-c64 | nestjs-express@node24-docker | drift -5.3% |

## Docker (primary environment)

### Docker — mixed, closed model, 64 connections: throughput

Median across repetitions (req/s); CV between repetitions in parentheses. ≥ — lower bound (generator or server not saturated), ✗ — invalid, ~ — in-run drift > 5 %.

| Implementation | Node 24 | Node 26 | Bun |
|---|---|---|---|
| node:http | 35,866 (0.6 %) | 37,835 (1.5 %) | 44,663 (0.1 %) |
| Bun.serve | — | — | 51,348 (0.2 %) |
| uWebSockets.js | 45,677 (0.2 %) | 46,478 (0.4 %) | — |
| ultimate-express | 33,282 (4.7 %) | 31,773 (0.9 %) | — |
| Express | 25,760 (1.7 %) | 27,661 (0.8 %) | 33,591 (1.1 %) |
| Fastify | 35,713 (1.0 %) | 37,195 (0.3 %) | 43,584 (0.6 %) |
| Hono | 28,416 (0.1 %) | 29,418 (1.2 %) | 46,782 (0.8 %) |
| Elysia | 31,344 (1.7 %) | 32,286 (0.9 %) | 49,858 (0.7 %) |
| h3 | 29,664 (0.6 %) | 31,300 (0.8 %) | 39,255 (0.2 %) |
| Nest + Express | 24,449 (0.8 %) ~ | 26,474 (1.5 %) | 32,247 (0.8 %) |
| Nest + Fastify | 27,442 (2.1 %) | 29,303 (1.1 %) | 35,057 (0.2 %) |
| Nest + NodeAdapter | 28,042 (2.4 %) | 29,701 (0.6 %) | 36,782 (0.6 %) |

### Docker — framework overhead relative to the baseline of the same runtime (mixed)

Throughput relative to node:http on the same runtime (for Bun also relative to Bun.serve). ΔCPU — difference in server CPU µs per request at a fixed 5,000 req/s.

| Implementation | Node 24: vs node:http / ΔCPU | Node 26: vs node:http / ΔCPU | Bun: vs node:http / ΔCPU |
|---|---|---|---|
| node:http | -0 % / 0.0 µs | -0 % / 0.0 µs | -0 % / 0.0 µs |
| Bun.serve | — | — | +15 % / -4.2 µs |
| uWebSockets.js | +27 % / -7.9 µs | +23 % / -6.9 µs | — |
| ultimate-express | -7 % / +9.2 µs | -16 % / +15.9 µs | — |
| Express | -28 % / +9.2 µs | -27 % / +10.0 µs | -25 % / +6.0 µs |
| Fastify | -0 % / +1.1 µs | -2 % / +2.5 µs | -2 % / +0.2 µs |
| Hono | -21 % / +10.7 µs | -22 % / +12.8 µs | +5 % / -0.8 µs |
| Elysia | -13 % / +1.8 µs | -15 % / +9.4 µs | +12 % / -2.6 µs |
| h3 | -17 % / +8.0 µs | -17 % / +9.8 µs | -12 % / +2.0 µs |
| Nest + Express | -32 % / +16.4 µs | -30 % / +14.6 µs | -28 % / +11.4 µs |
| Nest + Fastify | -23 % / +11.3 µs | -23 % / +10.8 µs | -22 % / +7.8 µs |
| Nest + NodeAdapter | -22 % / +10.7 µs | -21 % / +10.2 µs | -18 % / +7.0 µs |

| Implementation (Bun) | Throughput relative to Bun.serve |
|---|---|
| node:http | -13 % |
| Bun.serve | 0 % |
| Express | -35 % |
| Fastify | -15 % |
| Hono | -9 % |
| Elysia | -3 % |
| h3 | -24 % |
| Nest + Express | -37 % |
| Nest + Fastify | -32 % |
| Nest + NodeAdapter | -28 % |

### Docker — runtime effect on identical code

Ratios of median throughput (mixed, closed model) and of CPU per request at 5,000 req/s to Node 24 for the same implementation.

| Implementation | req/s Node 26 / Node 24 | req/s Bun / Node 24 | CPU/request Node 26 / Node 24 | CPU/request Bun / Node 24 |
|---|---|---|---|---|
| node:http | ×1.05 | ×1.25 | ×0.96 | ×0.90 |
| uWebSockets.js | ×1.02 | — | ×0.98 | — |
| ultimate-express | ×0.95 | — | ×1.09 | — |
| Express | ×1.07 | ×1.30 | ×0.98 | ×0.86 |
| Fastify | ×1.04 | ×1.22 | ×0.99 | ×0.88 |
| Hono | ×1.04 | ×1.65 | ×1.01 | ×0.72 |
| Elysia | ×1.03 | ×1.59 | ×1.12 | ×0.81 |
| h3 | ×1.06 | ×1.32 | ×1.00 | ×0.80 |
| Nest + Express | ×1.08 | ×1.32 | ×0.94 | ×0.85 |
| Nest + Fastify | ×1.07 | ×1.28 | ×0.96 | ×0.86 |
| Nest + NodeAdapter | ×1.06 | ×1.31 | ×0.96 | ×0.85 |

### NestJS: effect of the HTTP adapter (identical application code)

| Configuration | mixed req/s | same HTTP layer without Nest | CPU µs/request @5k | Δ CPU vs. layer without Nest, µs | p99 @5k, ms |
|---|---|---|---|---|---|
| Nest + Express @ Node 24 | 24,449 ~ | Express: 25,760 (-5 %) | 63.1 | +7.2 | 0.73 |
| Nest + Fastify @ Node 24 | 27,442 | Fastify: 35,713 (-23 %) | 58.1 | +10.2 | 0.66 |
| Nest + NodeAdapter @ Node 24 | 28,042 | node:http: 35,866 (-22 %) | 57.4 | +10.7 | 0.74 |
| Nest + Express @ Node 26 | 26,474 | Express: 27,661 (-4 %) | 59.5 | +4.6 | 0.64 |
| Nest + Fastify @ Node 26 | 29,303 | Fastify: 37,195 (-21 %) | 55.7 | +8.3 | 0.68 |
| Nest + NodeAdapter @ Node 26 | 29,701 | node:http: 37,835 (-21 %) | 55.1 | +10.2 | 0.66 |
| Nest + Express @ Bun | 32,247 | Express: 33,591 (-4 %) | 53.5 | +5.4 | 0.57 |
| Nest + Fastify @ Bun | 35,057 | Fastify: 43,584 (-20 %) | 49.8 | +7.6 | 0.58 |
| Nest + NodeAdapter @ Bun | 36,782 | node:http: 44,663 (-18 %) | 49.1 | +7.0 | 0.55 |

### Docker Node 24 — endpoint classes (req/s, closed model, 1 repetition)

| Implementation | health | auth-me | catalog | orders-read | orders-write |
|---|---|---|---|---|---|
| node:http | 121,935 | 76,668 | 41,466 | 61,330 | 41,027 |
| uWebSockets.js | 252,052 | 114,470 | 53,818 | 85,762 | 61,283 |
| ultimate-express | 144,810 | 71,800 | 43,845 | 56,004 | 34,646 |
| Express | 85,116 | 59,927 | 35,928 | 44,459 | 30,108 |
| Fastify | 123,395 | 77,571 | 43,629 | 63,965 | 40,904 |
| Hono | 98,708 | 65,552 | 38,577 | 49,510 | 21,685 |
| Elysia | 101,441 | 64,595 | 41,062 | 51,102 | 34,657 |
| h3 | 102,021 | 67,022 | 39,458 | 49,628 | 27,642 |
| Nest + Express | 71,944 | 45,567 | 30,237 | 37,420 | 25,842 |
| Nest + Fastify | 86,669 | 53,973 | 36,637 | 41,302 | 29,972 |
| Nest + NodeAdapter | 92,079 | 54,725 | 33,989 | 45,729 | 29,555 |

### Docker Node 26 — endpoint classes (req/s, closed model, 1 repetition)

| Implementation | health | auth-me | catalog | orders-read | orders-write |
|---|---|---|---|---|---|
| node:http | 136,384 | 82,482 | 46,265 | 68,302 | 43,958 |
| uWebSockets.js | 260,535 | 120,598 | 54,990 | 91,497 | 62,759 |
| ultimate-express | 114,386 | 73,539 | 39,678 | 57,800 | 37,430 |
| Express | 91,916 | 65,887 | 37,325 | 47,615 | 32,885 |
| Fastify | 135,786 | 82,866 | 45,864 | 67,151 | 44,764 |
| Hono | 107,858 | 71,587 | 39,089 | 53,723 | 22,423 |
| Elysia | 110,402 | 69,245 | 41,280 | 53,105 | 36,862 |
| h3 | 109,613 | 71,822 | 41,248 | 55,253 | 28,349 |
| Nest + Express | 76,788 | 48,452 | 33,124 | 38,565 | 26,063 |
| Nest + Fastify | 94,783 | 57,433 | 38,415 | 46,978 | 29,183 |
| Nest + NodeAdapter | 94,193 | 58,822 | 38,297 | 47,560 | 30,356 |

### Docker Bun — endpoint classes (req/s, closed model, 1 repetition)

| Implementation | health | auth-me | catalog | orders-read | orders-write |
|---|---|---|---|---|---|
| node:http | 149,497 | 104,146 | 48,838 | 82,586 | 60,902 |
| Bun.serve | 207,069 | 135,297 | 54,882 | 103,352 | 71,979 |
| Express | 122,699 | 90,284 | 43,094 | 69,509 | 46,021 |
| Fastify | 147,011 | 101,551 | 49,546 | 82,151 | 58,131 |
| Hono | 174,424 | 114,550 | 50,518 | 88,119 | 61,483 |
| Elysia | 189,696 | 123,178 | 54,902 | 98,727 | 70,973 |
| h3 | 170,375 | 115,202 | 50,567 | 85,671 | 34,163 |
| Nest + Express | 101,663 | 71,941 | 39,064 | 56,072 | 36,344 |
| Nest + Fastify | 107,623 | 76,461 | 42,065 | 63,040 | 40,836 |
| Nest + NodeAdapter | 120,854 | 81,297 | 43,672 | 66,314 | 44,493 |

### Docker — open model, fixed 5,000 req/s (equal load)

Latency from the intended send time (coordinated-omission corrected), ms; CPU — server CPU µs per request; cores — mean server utilisation.

| Configuration | req/s | p50 | p90 | p99 | p99.9 | CPU µs/request | cores | CV p99 / CV CPU, % | validity |
|---|---|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 5 000 | 0.06 | 0.09 | 0.63 | 0.82 | 46.7 | 0.23 | 0.2 / 0.2 | ok |
| node:http @ Node 26 | 5 000 | 0.06 | 0.10 | 0.66 | 0.88 | 44.9 | 0.22 | 4.1 / 6.1 | ok |
| node:http @ Bun | 5 000 | 0.06 | 0.09 | 0.51 | 0.83 | 42.0 | 0.21 | 0.6 / 0.3 | ok |
| Bun.serve @ Bun | 5 000 | 0.05 | 0.08 | 0.47 | 0.83 | 37.8 | 0.19 | 4.0 / 0.1 | ok |
| uWebSockets.js @ Node 24 | 5 000 | 0.06 | 0.08 | 0.63 | 0.87 | 38.9 | 0.19 | 1.2 / 1.9 | ok |
| uWebSockets.js @ Node 26 | 5 000 | 0.06 | 0.08 | 0.65 | 0.91 | 38.0 | 0.19 | 0.2 / 5.6 | ok |
| ultimate-express @ Node 24 | 5 000 | 0.07 | 0.10 | 0.88 | 1.76 | 55.9 | 0.28 | 29.1 / 8.0 | ok |
| ultimate-express @ Node 26 | 5 000 | 0.07 | 0.11 | 0.85 | 1.86 | 60.7 | 0.30 | 2.2 / 0.0 | ok |
| Express @ Node 24 | 5 000 | 0.07 | 0.10 | 0.62 | 0.82 | 55.9 | 0.28 | 0.6 / 0.3 | ok |
| Express @ Node 26 | 5 000 | 0.07 | 0.10 | 0.63 | 0.86 | 54.8 | 0.27 | 0.3 / 0.8 | ok |
| Express @ Bun | 5 000 | 0.06 | 0.10 | 0.53 | 1.55 | 48.0 | 0.24 | 1.9 / 0.3 | ok |
| Fastify @ Node 24 | 5 000 | 0.06 | 0.09 | 0.61 | 0.78 | 47.9 | 0.24 | 0.0 / 0.2 | ok |
| Fastify @ Node 26 | 5 000 | 0.06 | 0.09 | 0.63 | 0.86 | 47.4 | 0.24 | 1.5 / 1.0 | ok |
| Fastify @ Bun | 5 000 | 0.06 | 0.09 | 0.52 | 0.91 | 42.3 | 0.21 | 2.0 / 3.1 | ok |
| Hono @ Node 24 | 5 000 | 0.07 | 0.11 | 0.71 | 1.12 | 57.4 | 0.29 | 0.8 / 1.5 | ok |
| Hono @ Node 26 | 5 000 | 0.07 | 0.11 | 0.72 | 1.75 | 57.7 | 0.29 | 0.6 / 2.1 | ok |
| Hono @ Bun | 5 000 | 0.06 | 0.08 | 0.48 | 0.89 | 41.2 | 0.21 | 3.4 / 0.3 | ok |
| Elysia @ Node 24 | 5 000 | 0.07 | 0.10 | 0.67 | 0.93 | 48.5 | 0.24 | 1.2 / 6.0 | ok |
| Elysia @ Node 26 | 5 000 | 0.07 | 0.10 | 0.67 | 0.94 | 54.3 | 0.27 | 0.1 / 1.7 | ok |
| Elysia @ Bun | 5 000 | 0.05 | 0.08 | 0.48 | 0.81 | 39.4 | 0.20 | 1.3 / 0.2 | ok |
| h3 @ Node 24 | 5 000 | 0.07 | 0.11 | 0.69 | 0.97 | 54.8 | 0.27 | 2.3 / 5.3 | ok |
| h3 @ Node 26 | 5 000 | 0.07 | 0.10 | 0.69 | 1.03 | 54.7 | 0.27 | 0.1 / 0.1 | ok |
| h3 @ Bun | 5 000 | 0.06 | 0.09 | 0.52 | 0.92 | 44.0 | 0.22 | 0.4 / 0.9 | ok |
| Nest + Express @ Node 24 | 5 000 | 0.08 | 0.11 | 0.73 | 1.03 | 63.1 | 0.32 | 7.2 / 0.4 | ok |
| Nest + Express @ Node 26 | 5 000 | 0.08 | 0.11 | 0.64 | 0.90 | 59.5 | 0.30 | 2.9 / 5.1 | ok |
| Nest + Express @ Bun | 5 000 | 0.07 | 0.10 | 0.57 | 1.09 | 53.5 | 0.27 | 2.3 / 0.5 | ok |
| Nest + Fastify @ Node 24 | 5 000 | 0.07 | 0.10 | 0.66 | 0.97 | 58.1 | 0.29 | 7.2 / 2.3 | ok |
| Nest + Fastify @ Node 26 | 5 000 | 0.07 | 0.10 | 0.68 | 1.08 | 55.7 | 0.28 | 3.9 / 3.6 | ok |
| Nest + Fastify @ Bun | 5 000 | 0.06 | 0.10 | 0.58 | 1.05 | 49.8 | 0.25 | 1.3 / 4.1 | ok |
| Nest + NodeAdapter @ Node 24 | 5 000 | 0.07 | 0.10 | 0.74 | 1.00 | 57.4 | 0.29 | 13.4 / 2.7 | ok |
| Nest + NodeAdapter @ Node 26 | 5 000 | 0.07 | 0.10 | 0.66 | 1.03 | 55.1 | 0.28 | 0.3 / 1.3 | ok |
| Nest + NodeAdapter @ Bun | 5 000 | 0.06 | 0.10 | 0.55 | 1.03 | 49.1 | 0.25 | 0.5 / 0.8 | ok |

### Docker — open model, 70 % of the own maximum

Latency from the intended send time (coordinated-omission corrected), ms; CPU — server CPU µs per request; cores — mean server utilisation.

| Configuration | req/s | p50 | p90 | p99 | p99.9 | CPU µs/request | cores | CV p99 / CV CPU, % | validity |
|---|---|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 25,106 | 0.07 | 0.58 | 1.24 | 3.92 | 32.8 | 0.82 | 2.7 / 1.9 | ok |
| node:http @ Node 26 | 26,485 | 0.07 | 0.59 | 1.32 | 3.99 | 31.8 | 0.84 | 0.5 / 1.3 | ok |
| node:http @ Bun | 31,264 | 0.08 | 0.62 | 1.52 | 4.89 | 26.9 | 0.84 | 4.4 / 1.9 | ok |
| Bun.serve @ Bun | 35,944 | 0.07 | 0.59 | 1.60 | 3.31 | 23.4 | 0.84 | 4.1 / 0.9 | ok |
| uWebSockets.js @ Node 24 | 31,974 | 0.07 | 0.62 | 1.36 | 4.64 | 26.2 | 0.84 | 12.2 / 0.1 | ok |
| uWebSockets.js @ Node 26 | 32,535 | 0.07 | 0.65 | 1.46 | 5.00 | 25.4 | 0.83 | 9.8 / 0.2 | ok |
| ultimate-express @ Node 24 | 23,297 | 0.08 | 0.80 | 2.58 | 7.22 | 38.4 | 0.90 | 4.3 / 0.7 | ok |
| ultimate-express @ Node 26 | 22,241 | 0.10 | 1.03 | 2.42 | 6.20 | 44.8 | 1.00 | 2.0 / 0.3 | ok |
| Express @ Node 24 | 18,032 | 0.07 | 0.49 | 1.05 | 2.80 | 42.4 | 0.77 | 2.0 / 0.1 | ok |
| Express @ Node 26 | 19,363 | 0.07 | 0.52 | 1.11 | 3.67 | 41.1 | 0.80 | 2.4 / 0.6 | ok |
| Express @ Bun | 23,514 | 0.06 | 0.49 | 1.30 | 3.08 | 33.6 | 0.79 | 5.6 / 3.0 | ok |
| Fastify @ Node 24 | 24,999 | 0.08 | 0.61 | 1.36 | 5.09 | 33.4 | 0.84 | 2.4 / 2.7 | ok |
| Fastify @ Node 26 | 26,037 | 0.08 | 0.61 | 1.36 | 6.45 | 32.5 | 0.85 | 4.4 / 2.3 | ok |
| Fastify @ Bun | 30,509 | 0.08 | 0.62 | 1.62 | 5.76 | 27.5 | 0.84 | 3.9 / 1.3 | ok |
| Hono @ Node 24 | 19,891 | 0.09 | 0.74 | 3.06 | 7.49 | 43.7 | 0.87 | 9.4 / 0.3 | ok |
| Hono @ Node 26 | 20,593 | 0.08 | 0.66 | 4.03 | 8.94 | 41.9 | 0.86 | 15.4 / 0.7 | ok |
| Hono @ Bun | 32,748 | 0.08 | 0.62 | 1.93 | 6.17 | 26.0 | 0.85 | 27.1 / 0.8 | ok |
| Elysia @ Node 24 | 21,941 | 0.08 | 0.61 | 1.53 | 4.47 | 39.1 | 0.86 | 1.9 / 0.2 | ok |
| Elysia @ Node 26 | 22,600 | 0.08 | 0.64 | 1.81 | 5.49 | 38.0 | 0.86 | 8.1 / 0.8 | ok |
| Elysia @ Bun | 34,900 | 0.06 | 0.59 | 1.75 | 5.90 | 24.1 | 0.84 | 1.7 / 0.0 | ok |
| h3 @ Node 24 | 20,765 | 0.09 | 0.69 | 2.05 | 6.04 | 41.6 | 0.86 | 12.8 / 2.0 | ok |
| h3 @ Node 26 | 21,910 | 0.07 | 0.62 | 1.60 | 7.49 | 39.5 | 0.86 | 6.0 / 1.5 | ok |
| h3 @ Bun | 27,478 | 0.08 | 0.54 | 1.53 | 6.08 | 30.8 | 0.85 | 0.8 / 2.7 | ok |
| Nest + Express @ Node 24 | 17,057 | 0.10 | 0.70 | 1.62 | 16.18 | 48.2 | 0.82 | 24.8 / 3.9 | ok |
| Nest + Express @ Node 26 | 18,532 | 0.08 | 0.58 | 1.38 | 4.23 | 45.5 | 0.84 | 15.1 / 1.5 | ok |
| Nest + Express @ Bun | 22,573 | 0.07 | 0.64 | 1.78 | 7.86 | 37.0 | 0.83 | 10.3 / 1.9 | ok |
| Nest + Fastify @ Node 24 | 19,209 | 0.08 | 0.59 | 1.48 | 4.71 | 43.1 | 0.83 | 21.0 / 2.9 | ok |
| Nest + Fastify @ Node 26 | 20,512 | 0.08 | 0.62 | 1.76 | 4.53 | 41.9 | 0.86 | 25.4 / 0.7 | ok |
| Nest + Fastify @ Bun | 24,540 | 0.08 | 0.64 | 1.81 | 5.44 | 34.3 | 0.84 | 11.7 / 1.1 | ok |
| Nest + NodeAdapter @ Node 24 | 19,629 | 0.09 | 0.65 | 1.69 | 12.03 | 42.9 | 0.84 | 9.4 / 1.4 | ok |
| Nest + NodeAdapter @ Node 26 | 20,791 | 0.07 | 0.60 | 1.68 | 4.76 | 41.6 | 0.86 | 2.1 / 0.8 | ok |
| Nest + NodeAdapter @ Bun | 25,748 | 0.09 | 0.62 | 1.70 | 5.40 | 31.7 | 0.81 | 2.0 / 0.3 | ok |

### Docker — cost of error paths (mixed, 5,000 req/s, p50 per class)

At moderate load p50 ≈ service time. Successful: GET /products/:id, GET /orders/:id, GET /me. Errors: 400 (invalid order), 401, 403, 404 (product), 404 (foreign order).

| Configuration | success p50, µs | errors p50, µs | errors / success | POST /orders [400] µs | GET /orders [401] µs | GET /admin/stats [403] µs | GET /products/:id [404] µs | GET /orders/:id [404] µs |
|---|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 52 | 58 | ×1.13 | 75 | 52 | 57 | 51 | 58 |
| node:http @ Node 26 | 52 | 59 | ×1.15 | 77 | 52 | 58 | 51 | 59 |
| node:http @ Bun | 47 | 53 | ×1.12 | 67 | 48 | 51 | 46 | 51 |
| Bun.serve @ Bun | 44 | 49 | ×1.12 | 62 | 44 | 47 | 43 | 48 |
| uWebSockets.js @ Node 24 | 47 | 54 | ×1.15 | 69 | 48 | 53 | 47 | 54 |
| uWebSockets.js @ Node 26 | 47 | 54 | ×1.15 | 69 | 47 | 52 | 47 | 54 |
| ultimate-express @ Node 24 | 55 | 66 | ×1.21 | 86 | 58 | 65 | 58 | 66 |
| ultimate-express @ Node 26 | 54 | 67 | ×1.22 | 85 | 58 | 65 | 58 | 66 |
| Express @ Node 24 | 57 | 70 | ×1.21 | 91 | 59 | 69 | 62 | 68 |
| Express @ Node 26 | 57 | 69 | ×1.19 | 90 | 59 | 67 | 61 | 67 |
| Express @ Bun | 51 | 59 | ×1.17 | 77 | 53 | 57 | 54 | 57 |
| Fastify @ Node 24 | 52 | 61 | ×1.17 | 79 | 54 | 59 | 53 | 61 |
| Fastify @ Node 26 | 51 | 61 | ×1.19 | 79 | 54 | 59 | 53 | 60 |
| Fastify @ Bun | 48 | 55 | ×1.14 | 70 | 50 | 52 | 49 | 54 |
| Hono @ Node 24 | 56 | 68 | ×1.22 | 98 | 59 | 66 | 56 | 63 |
| Hono @ Node 26 | 55 | 67 | ×1.23 | 97 | 59 | 64 | 55 | 63 |
| Hono @ Bun | 47 | 53 | ×1.13 | 66 | 48 | 52 | 47 | 52 |
| Elysia @ Node 24 | 58 | 79 | ×1.36 | 94 | 73 | 79 | 71 | 79 |
| Elysia @ Node 26 | 57 | 79 | ×1.39 | 94 | 74 | 78 | 70 | 80 |
| Elysia @ Bun | 45 | 52 | ×1.15 | 65 | 47 | 51 | 46 | 51 |
| h3 @ Node 24 | 57 | 77 | ×1.35 | 98 | 72 | 78 | 65 | 73 |
| h3 @ Node 26 | 56 | 74 | ×1.32 | 94 | 70 | 74 | 62 | 71 |
| h3 @ Bun | 48 | 63 | ×1.32 | 79 | 59 | 62 | 55 | 60 |
| Nest + Express @ Node 24 | 64 | 74 | ×1.16 | 99 | 65 | 74 | 62 | 72 |
| Nest + Express @ Node 26 | 64 | 74 | ×1.16 | 100 | 66 | 74 | 61 | 72 |
| Nest + Express @ Bun | 55 | 65 | ×1.17 | 89 | 59 | 63 | 54 | 61 |
| Nest + Fastify @ Node 24 | 60 | 71 | ×1.18 | 93 | 64 | 71 | 59 | 69 |
| Nest + Fastify @ Node 26 | 60 | 70 | ×1.18 | 93 | 62 | 70 | 58 | 68 |
| Nest + Fastify @ Bun | 53 | 64 | ×1.20 | 86 | 59 | 63 | 54 | 60 |
| Nest + NodeAdapter @ Node 24 | 58 | 69 | ×1.19 | 92 | 61 | 69 | 58 | 67 |
| Nest + NodeAdapter @ Node 26 | 57 | 68 | ×1.19 | 92 | 60 | 67 | 57 | 66 |
| Nest + NodeAdapter @ Bun | 52 | 62 | ×1.20 | 85 | 56 | 60 | 52 | 59 |

### Docker — memory and cold start

Idle RSS — median of the cold starts; peak — maximum over all mixed repetitions (closed model); post — 3 s after the load. Cold start — from process/container start to the first 200 response, and to `listen` inside the process.

| Configuration | Idle RSS, MiB | Peak RSS, MiB | Post-load RSS, MiB | Start to first 200, ms | In-process start, ms |
|---|---|---|---|---|---|
| node:http @ Node 24 | 85.7 | 139 | 138 | 131 | 64 |
| node:http @ Node 26 | 88.7 | 125 | 120 | 125 | 59 |
| node:http @ Bun | 56.9 | 117 | 92 | 101 | 39 |
| Bun.serve @ Bun | 54.3 | 89 | 69 | 98 | 36 |
| uWebSockets.js @ Node 24 | 79.2 | 119 | 118 | 121 | 55 |
| uWebSockets.js @ Node 26 | 79.7 | 104 | 101 | 117 | 52 |
| ultimate-express @ Node 24 | 100.5 | 142 | 141 | 145 | 78 |
| ultimate-express @ Node 26 | 98.3 | 125 | 121 | 141 | 78 |
| Express @ Node 24 | 94.9 | 145 | 143 | 157 | 91 |
| Express @ Node 26 | 96.9 | 133 | 129 | 147 | 82 |
| Express @ Bun | 66.2 | 135 | 105 | 133 | 66 |
| Fastify @ Node 24 | 93.5 | 147 | 147 | 162 | 97 |
| Fastify @ Node 26 | 94.2 | 133 | 129 | 175 | 102 |
| Fastify @ Bun | 69.5 | 138 | 106 | 157 | 95 |
| Hono @ Node 24 | 90.3 | 167 | 163 | 145 | 76 |
| Hono @ Node 26 | 94.2 | 157 | 152 | 136 | 69 |
| Hono @ Bun | 55.3 | 104 | 76 | 101 | 38 |
| Elysia @ Node 24 | 97.0 | 152 | 152 | 178 | 108 |
| Elysia @ Node 26 | 98.1 | 138 | 130 | 172 | 107 |
| Elysia @ Bun | 61.7 | 99 | 75 | 124 | 55 |
| h3 @ Node 24 | 87.8 | 158 | 154 | 149 | 79 |
| h3 @ Node 26 | 90.0 | 140 | 136 | 144 | 75 |
| h3 @ Bun | 56.0 | 86 | 73 | 111 | 46 |
| Nest + Express @ Node 24 | 116.9 | 176 | 172 | 247 | 183 |
| Nest + Express @ Node 26 | 115.3 | 161 | 153 | 241 | 173 |
| Nest + Express @ Bun | 85.2 | 165 | 138 | 193 | 124 |
| Nest + Fastify @ Node 24 | 119.0 | 185 | 181 | 260 | 195 |
| Nest + Fastify @ Node 26 | 115.2 | 168 | 158 | 252 | 185 |
| Nest + Fastify @ Bun | 87.5 | 171 | 124 | 211 | 144 |
| Nest + NodeAdapter @ Node 24 | 118.1 | 181 | 178 | 244 | 179 |
| Nest + NodeAdapter @ Node 26 | 115.9 | 157 | 150 | 238 | 169 |
| Nest + NodeAdapter @ Bun | 84.8 | 163 | 136 | 184 | 118 |

### Docker — warm-up convergence (30 s) from per-second mixed series

Last 5 s of the warm-up vs. the mean of the measurement window, and first vs. last 5 s of the window (maximum |%| over repetitions). Configurations whose last warm-up seconds differ from the window by more than 3 %: node-http@node26-docker (4.7 %), nestjs-express@node24-docker (3.9 %), fastify@node24-docker (3.1 %).

| Configuration | end of warm-up vs. window, max |%| | window start vs. end, max |%| |
|---|---|---|
| node-http@node26-docker | 4.7 | 3.0 |
| nestjs-express@node24-docker | 3.9 | 5.3 |
| fastify@node24-docker | 3.1 | 1.7 |
| nestjs-express@bun-docker | 2.5 | 0.6 |
| nestjs-node@node26-docker | 2.5 | 0.7 |
| nestjs-fastify@node24-docker | 2.4 | 2.8 |
| elysia@node26-docker | 2.2 | 2.8 |
| nestjs-fastify@node26-docker | 2.0 | 0.8 |
| fastify@node26-docker | 1.9 | 1.8 |
| node-http@node24-docker | 1.8 | 0.7 |
| hono@node26-docker | 1.7 | 1.0 |
| nestjs-express@node26-docker | 1.5 | 1.1 |

## Native macOS (secondary environment)

### Native macOS — mixed, closed model, 64 connections: throughput

Median across repetitions (req/s); CV between repetitions in parentheses. ≥ — lower bound (generator or server not saturated), ✗ — invalid, ~ — in-run drift > 5 %.

| Implementation | Node 24 | Bun |
|---|---|---|
| node:http | 25,807 (0.3 %) | 30,311 (0.2 %) |
| Bun.serve | — | 32,990 (0.4 %) |
| Express | 22,254 (0.2 %) | 27,279 (0.3 %) |
| Fastify | 26,054 (0.2 %) | 30,007 (0.4 %) |
| Hono | 22,327 (0.5 %) | 30,732 (0.6 %) |
| Nest + Express | 20,262 (0.5 %) | 24,619 (0.5 %) |
| Nest + Fastify | 22,451 (0.2 %) | 25,870 (0.4 %) |
| Nest + NodeAdapter | 22,633 (0.4 %) | 26,841 (0.6 %) |

### Native macOS — framework overhead relative to the baseline of the same runtime (mixed)

Throughput relative to node:http on the same runtime (for Bun also relative to Bun.serve). ΔCPU — difference in server CPU µs per request at a fixed 5,000 req/s.

| Implementation | Node 24: vs node:http / ΔCPU | Bun: vs node:http / ΔCPU |
|---|---|---|
| node:http | -0 % / 0.0 µs | -0 % / 0.0 µs |
| Bun.serve | — | +9 % / -3.0 µs |
| Express | -14 % / +6.7 µs | -10 % / +4.2 µs |
| Fastify | +1 % / +0.2 µs | -1 % / +0.2 µs |
| Hono | -13 % / +9.2 µs | +1 % / -0.3 µs |
| Nest + Express | -21 % / +10.4 µs | -19 % / +8.3 µs |
| Nest + Fastify | -13 % / +6.7 µs | -15 % / +6.3 µs |
| Nest + NodeAdapter | -12 % / +6.2 µs | -11 % / +4.4 µs |

| Implementation (Bun) | Throughput relative to Bun.serve |
|---|---|
| node:http | -8 % |
| Bun.serve | 0 % |
| Express | -17 % |
| Fastify | -9 % |
| Hono | -7 % |
| Nest + Express | -25 % |
| Nest + Fastify | -22 % |
| Nest + NodeAdapter | -19 % |

### Native macOS — open model, fixed 5,000 req/s (equal load)

Latency from the intended send time (coordinated-omission corrected), ms; CPU — server CPU µs per request; cores — mean server utilisation.

| Configuration | req/s | p50 | p90 | p99 | p99.9 | CPU µs/request | cores | CV p99 / CV CPU, % | validity |
|---|---|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 5 000 | 0.11 | 0.14 | 0.66 | 0.87 | 51.2 | 0.26 | 0.3 / 0.6 | ok |
| node:http @ Bun | 5 000 | 0.11 | 0.13 | 0.51 | 0.88 | 45.8 | 0.23 | 0.6 / 0.3 | ok |
| Bun.serve @ Bun | 5 000 | 0.11 | 0.13 | 0.48 | 0.81 | 42.8 | 0.21 | 0.3 / 0.0 | ok |
| Express @ Node 24 | 5 000 | 0.12 | 0.14 | 0.67 | 0.91 | 57.9 | 0.29 | 0.4 / 0.2 | ok |
| Express @ Bun | 5 000 | 0.11 | 0.14 | 0.53 | 0.95 | 50.0 | 0.25 | 0.5 / 0.3 | ok |
| Fastify @ Node 24 | 5 000 | 0.11 | 0.14 | 0.65 | 0.89 | 51.4 | 0.26 | 0.3 / 0.3 | ok |
| Fastify @ Bun | 5 000 | 0.11 | 0.13 | 0.52 | 0.92 | 46.0 | 0.23 | 0.8 / 0.4 | ok |
| Hono @ Node 24 | 5 000 | 0.12 | 0.15 | 0.71 | 1.02 | 60.4 | 0.30 | 0.9 / 0.2 | ok |
| Hono @ Bun | 5 000 | 0.11 | 0.13 | 0.48 | 0.83 | 45.4 | 0.23 | 0.1 / 1.4 | ok |
| Nest + Express @ Node 24 | 5 000 | 0.12 | 0.15 | 0.67 | 0.95 | 61.6 | 0.31 | 0.2 / 0.1 | ok |
| Nest + Express @ Bun | 5 000 | 0.12 | 0.14 | 0.55 | 1.05 | 54.0 | 0.27 | 0.9 / 0.5 | ok |
| Nest + Fastify @ Node 24 | 5 000 | 0.12 | 0.15 | 0.67 | 0.96 | 57.9 | 0.29 | 0.2 / 0.0 | ok |
| Nest + Fastify @ Bun | 5 000 | 0.11 | 0.14 | 0.55 | 1.04 | 52.1 | 0.26 | 0.6 / 0.5 | ok |
| Nest + NodeAdapter @ Node 24 | 5 000 | 0.12 | 0.14 | 0.67 | 0.92 | 57.4 | 0.29 | 0.6 / 0.2 | ok |
| Nest + NodeAdapter @ Bun | 5 000 | 0.11 | 0.14 | 0.54 | 1.03 | 50.2 | 0.25 | 0.9 / 0.8 | ok |

### Native macOS — memory and cold start

Idle RSS — median of the cold starts; peak — maximum over all mixed repetitions (closed model); post — 3 s after the load. Cold start — from process/container start to the first 200 response, and to `listen` inside the process.

| Configuration | Idle RSS, MiB | Peak RSS, MiB | Post-load RSS, MiB | Start to first 200, ms | In-process start, ms |
|---|---|---|---|---|---|
| node:http @ Node 24 | 78.0 | 206 | 206 | 89 | 65 |
| node:http @ Bun | 58.9 | 146 | 144 | 51 | 41 |
| Bun.serve @ Bun | 55.8 | 118 | 116 | 43 | 34 |
| Express @ Node 24 | 89.3 | 222 | 217 | 115 | 90 |
| Express @ Bun | 69.1 | 164 | 162 | 78 | 69 |
| Fastify @ Node 24 | 86.8 | 211 | 208 | 128 | 101 |
| Fastify @ Bun | 71.5 | 168 | 165 | 96 | 83 |
| Hono @ Node 24 | 86.6 | 277 | 271 | 102 | 73 |
| Hono @ Bun | 58.3 | 127 | 121 | 49 | 39 |
| Nest + Express @ Node 24 | 110.0 | 256 | 241 | 203 | 177 |
| Nest + Express @ Bun | 89.7 | 199 | 195 | 136 | 121 |
| Nest + Fastify @ Node 24 | 112.6 | 267 | 244 | 220 | 191 |
| Nest + Fastify @ Bun | 91.8 | 204 | 199 | 146 | 133 |
| Nest + NodeAdapter @ Node 24 | 110.3 | 255 | 253 | 206 | 179 |
| Nest + NodeAdapter @ Bun | 89.3 | 195 | 191 | 129 | 118 |

### Native macOS — warm-up convergence (20 s) from per-second mixed series

Last 5 s of the warm-up vs. the mean of the measurement window, and first vs. last 5 s of the window (maximum |%| over repetitions). Configurations whose last warm-up seconds differ from the window by more than 3 %: none.

| Configuration | end of warm-up vs. window, max |%| | window start vs. end, max |%| |
|---|---|---|
| node-http@bun-native | 0.9 | 0.3 |
| nestjs-express@bun-native | 0.8 | 0.6 |
| nestjs-fastify@bun-native | 0.8 | 1.0 |
| express@bun-native | 0.7 | 0.4 |
| hono@node24-native | 0.5 | 0.3 |
| bun-serve@bun-native | 0.5 | 0.3 |
| nestjs-node@bun-native | 0.5 | 1.1 |
| node-http@node24-native | 0.4 | 0.5 |
| fastify@node24-native | 0.4 | 0.7 |
| hono@bun-native | 0.3 | 0.8 |
| nestjs-fastify@node24-native | 0.3 | 0.3 |
| express@node24-native | 0.3 | 0.4 |

### Docker and native on the same machine (indicative; environments are not compared directly)

Native macOS is the secondary environment: in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine with neither the server nor the load generator CPU-bound (the observed limit of that setup, not a general limit of macOS); Docker is Linux in a VM with pinned vCPUs. The ratio shows the effect of the environment, not of the framework.

| Configuration | Docker req/s | Native req/s | Native / Docker | CPU @5k Docker | CPU @5k native | p99 @5k Docker | p99 @5k native |
|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 35,866 | 25,807 | ×0.72 | 46.7 | 51.2 | 0.63 | 0.66 |
| node:http @ Bun | 44,663 | 30,311 | ×0.68 | 42.0 | 45.8 | 0.51 | 0.51 |
| Bun.serve @ Bun | 51,348 | 32,990 | ×0.64 | 37.8 | 42.8 | 0.47 | 0.48 |
| Express @ Node 24 | 25,760 | 22,254 | ×0.86 | 55.9 | 57.9 | 0.62 | 0.67 |
| Express @ Bun | 33,591 | 27,279 | ×0.81 | 48.0 | 50.0 | 0.53 | 0.53 |
| Fastify @ Node 24 | 35,713 | 26,054 | ×0.73 | 47.9 | 51.4 | 0.61 | 0.65 |
| Fastify @ Bun | 43,584 | 30,007 | ×0.69 | 42.3 | 46.0 | 0.52 | 0.52 |
| Hono @ Node 24 | 28,416 | 22,327 | ×0.79 | 57.4 | 60.4 | 0.71 | 0.71 |
| Hono @ Bun | 46,782 | 30,732 | ×0.66 | 41.2 | 45.4 | 0.48 | 0.48 |
| Nest + Express @ Node 24 | 24,449 | 20,262 | ×0.83 | 63.1 | 61.6 | 0.73 | 0.67 |
| Nest + Express @ Bun | 32,247 | 24,619 | ×0.76 | 53.5 | 54.0 | 0.57 | 0.55 |
| Nest + Fastify @ Node 24 | 27,442 | 22,451 | ×0.82 | 58.1 | 57.9 | 0.66 | 0.67 |
| Nest + Fastify @ Bun | 35,057 | 25,870 | ×0.74 | 49.8 | 52.1 | 0.58 | 0.55 |
| Nest + NodeAdapter @ Node 24 | 28,042 | 22,633 | ×0.81 | 57.4 | 57.4 | 0.74 | 0.67 |
| Nest + NodeAdapter @ Bun | 36,782 | 26,841 | ×0.73 | 49.1 | 50.2 | 0.55 | 0.54 |

### Static metrics

| Implementation | Framework LOC | direct dependencies | installed packages | prod node_modules, MiB | app layer in image, MiB | tsc build, ms |
|---|---|---|---|---|---|---|
| node:http | 224 | 0 | 1 | 5.9 | 8.8 | 61 |
| Bun.serve | 163 | 0 | 1 | 5.9 | 8.8 | 70 |
| uWebSockets.js | 281 | 1 | 2 | 96.1 | 130.9 | 62 |
| ultimate-express | 158 | 1 | 63 | 101.2 | 139.8 | 68 |
| Express | 171 | 1 | 66 | 8.1 | 14.1 | 67 |
| Fastify | 223 | 1 | 49 | 14.1 | 25.5 | 127 |
| Hono | 192 | 2 | 3 | 7.3 | 13.1 | 109 |
| Elysia | 211 | 3 | 21 | 10.0 | 18.9 | 93 |
| h3 | 206 | 1 | 5 | 7.0 | 10.6 | 66 |
| Nest + Express | 23 + 384 | 5 | 96 | 15.3 | 33.5 | 85 |
| Nest + Fastify | 38 + 384 | 5 | 150 | 24.1 | 51.5 | 129 |
| Nest + NodeAdapter | 21 + 384 | 5 | 112 | 16.7 | 36.6 | 86 |
