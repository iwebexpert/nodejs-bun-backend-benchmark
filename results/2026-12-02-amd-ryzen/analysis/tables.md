# Study tables (generated)

Source: results/2026-12-02-amd-ryzen. All values are computed from summary.json and the raw run records by bench/src/report/analyze.ts.

Main-series runs: 514; requests in measurement windows: 239,750,349; in warm-ups: 257,331,806.

### Measurement validity

Measurement groups (configuration × scenario): Docker 256, native 84. With remarks: 1 (invalid: 0).

| Environment | Scenario | Configuration | Remarks |
|---|---|---|---|
| docker | mixed-closed-c64 | elysia@bun-docker | drift -5.0% |

## Docker (primary environment)

### Docker — mixed, closed model, 64 connections: throughput

Median across repetitions (req/s); CV between repetitions in parentheses. ≥ — lower bound (generator or server not saturated), ✗ — invalid, ~ — in-run drift > 5 %.

| Implementation | Node 24 | Node 26 | Bun |
|---|---|---|---|
| node:http | 16,785 (1.0 %) | 18,277 (2.2 %) | 20,390 (1.2 %) |
| Bun.serve | — | — | 24,935 (0.3 %) |
| uWebSockets.js | 25,159 (1.9 %) | 25,333 (0.5 %) | — |
| ultimate-express | 14,963 (5.6 %) | 14,379 (0.7 %) | — |
| Express | 12,789 (0.7 %) | 13,579 (0.5 %) | 15,765 (0.9 %) |
| Fastify | 17,194 (0.8 %) | 18,231 (0.9 %) | 20,090 (1.7 %) |
| Hono | 12,180 (1.4 %) | 12,855 (0.8 %) | 21,477 (1.0 %) |
| Elysia | 13,506 (0.5 %) | 14,019 (1.5 %) | 23,795 (0.7 %) ~ |
| h3 | 12,691 (0.8 %) | 13,500 (0.9 %) | 17,644 (1.4 %) |
| Nest + Express | 10,445 (0.7 %) | 11,105 (1.3 %) | 12,919 (0.6 %) |
| Nest + Fastify | 11,813 (1.6 %) | 13,105 (0.9 %) | 14,539 (1.4 %) |
| Nest + NodeAdapter | 12,255 (1.4 %) | 13,305 (3.1 %) | 15,554 (0.9 %) |

### Docker — framework overhead relative to the baseline of the same runtime (mixed)

Throughput relative to node:http on the same runtime (for Bun also relative to Bun.serve). ΔCPU — difference in server CPU µs per request at a fixed 5,000 req/s.

| Implementation | Node 24: vs node:http / ΔCPU | Node 26: vs node:http / ΔCPU | Bun: vs node:http / ΔCPU |
|---|---|---|---|
| node:http | -0 % / 0.0 µs | -0 % / 0.0 µs | -0 % / 0.0 µs |
| Bun.serve | — | — | +22 % / -9.0 µs |
| uWebSockets.js | +50 % / -23.6 µs | +39 % / -17.4 µs | — |
| ultimate-express | -11 % / +10.4 µs | -21 % / +27.9 µs | — |
| Express | -24 % / +18.4 µs | -26 % / +18.5 µs | -23 % / +15.8 µs |
| Fastify | +2 % / -2.6 µs | -0 % / +0.9 µs | -1 % / +2.8 µs |
| Hono | -27 % / +24.4 µs | -30 % / +25.3 µs | +5 % / -0.9 µs |
| Elysia | -20 % / +9.7 µs | -23 % / +15.9 µs | +17 % / -3.5 µs |
| h3 | -24 % / +22.9 µs | -26 % / +23.3 µs | -13 % / +13.0 µs |
| Nest + Express | -38 % / +35.3 µs | -39 % / +33.9 µs | -37 % / +30.6 µs |
| Nest + Fastify | -30 % / +26.5 µs | -28 % / +19.9 µs | -29 % / +25.9 µs |
| Nest + NodeAdapter | -27 % / +20.1 µs | -27 % / +20.9 µs | -24 % / +22.0 µs |

| Implementation (Bun) | Throughput relative to Bun.serve |
|---|---|
| node:http | -18 % |
| Bun.serve | 0 % |
| Express | -37 % |
| Fastify | -19 % |
| Hono | -14 % |
| Elysia | -5 % |
| h3 | -29 % |
| Nest + Express | -48 % |
| Nest + Fastify | -42 % |
| Nest + NodeAdapter | -38 % |

### Docker — runtime effect on identical code

Ratios of median throughput (mixed, closed model) and of CPU per request at 5,000 req/s to Node 24 for the same implementation.

| Implementation | req/s Node 26 / Node 24 | req/s Bun / Node 24 | CPU/request Node 26 / Node 24 | CPU/request Bun / Node 24 |
|---|---|---|---|---|
| node:http | ×1.09 | ×1.21 | ×0.95 | ×0.85 |
| uWebSockets.js | ×1.01 | — | ×1.03 | — |
| ultimate-express | ×0.96 | — | ×1.14 | — |
| Express | ×1.06 | ×1.23 | ×0.96 | ×0.86 |
| Fastify | ×1.06 | ×1.17 | ×0.99 | ×0.91 |
| Hono | ×1.06 | ×1.76 | ×0.97 | ×0.66 |
| Elysia | ×1.04 | ×1.76 | ×1.02 | ×0.73 |
| h3 | ×1.06 | ×1.39 | ×0.97 | ×0.79 |
| Nest + Express | ×1.06 | ×1.24 | ×0.95 | ×0.86 |
| Nest + Fastify | ×1.11 | ×1.23 | ×0.91 | ×0.88 |
| Nest + NodeAdapter | ×1.09 | ×1.27 | ×0.97 | ×0.90 |

### NestJS: effect of the HTTP adapter (identical application code)

| Configuration | mixed req/s | same HTTP layer without Nest | CPU µs/request @5k | Δ CPU vs. layer without Nest, µs | p99 @5k, ms |
|---|---|---|---|---|---|
| Nest + Express @ Node 24 | 10,445 | Express: 12,789 (-18 %) | 122.5 | +16.9 | 1.70 |
| Nest + Fastify @ Node 24 | 11,813 | Fastify: 17,194 (-31 %) | 113.7 | +29.1 | 1.52 |
| Nest + NodeAdapter @ Node 24 | 12,255 | node:http: 16,785 (-27 %) | 107.2 | +20.1 | 1.32 |
| Nest + Express @ Node 26 | 11,105 | Express: 13,579 (-18 %) | 116.9 | +15.4 | 1.33 |
| Nest + Fastify @ Node 26 | 13,105 | Fastify: 18,231 (-28 %) | 102.9 | +19.0 | 1.34 |
| Nest + NodeAdapter @ Node 26 | 13,305 | node:http: 18,277 (-27 %) | 103.9 | +20.9 | 1.35 |
| Nest + Express @ Bun | 12,919 | Express: 15,765 (-18 %) | 105.1 | +14.8 | 1.87 |
| Nest + Fastify @ Bun | 14,539 | Fastify: 20,090 (-28 %) | 100.4 | +23.1 | 1.73 |
| Nest + NodeAdapter @ Bun | 15,554 | node:http: 20,390 (-24 %) | 96.5 | +22.0 | 1.75 |

### Docker Node 24 — endpoint classes (req/s, closed model, 1 repetition)

| Implementation | health | auth-me | catalog | orders-read | orders-write |
|---|---|---|---|---|---|
| node:http | 64,008 | 33,467 | 24,554 | 25,236 | 17,238 |
| uWebSockets.js | 103,840 | 61,616 | 35,437 | 48,608 | 32,559 |
| ultimate-express | 56,019 | 41,127 | 27,674 | 30,171 | 14,077 |
| Express | 48,708 | 25,866 | 19,296 | 18,099 | 11,711 |
| Fastify | 65,982 | 36,035 | 27,511 | 28,158 | 17,462 |
| Hono | 55,444 | 27,963 | 21,386 | 20,203 | 7,842 |
| Elysia | 55,379 | 24,894 | 23,724 | 19,693 | 13,255 |
| h3 | 55,218 | 28,684 | 22,626 | 20,887 | 10,155 |
| Nest + Express | 35,893 | 17,389 | 15,757 | 14,014 | 9,263 |
| Nest + Fastify | 43,590 | 20,872 | 19,375 | 16,772 | 10,917 |
| Nest + NodeAdapter | 50,532 | 22,260 | 19,836 | 17,792 | 11,196 |

### Docker Node 26 — endpoint classes (req/s, closed model, 1 repetition)

| Implementation | health | auth-me | catalog | orders-read | orders-write |
|---|---|---|---|---|---|
| node:http | 70,763 | 40,299 | 28,621 | 30,759 | 19,301 |
| uWebSockets.js | 105,755 | 63,875 | 37,561 | 51,122 | 31,808 |
| ultimate-express | 56,628 | 35,099 | 23,309 | 25,491 | 13,782 |
| Express | 53,862 | 29,281 | 21,743 | 19,915 | 12,238 |
| Fastify | 71,782 | 41,016 | 30,005 | 32,148 | 18,787 |
| Hono | 57,858 | 30,796 | 22,798 | 21,959 | 7,960 |
| Elysia | 60,506 | 27,361 | 25,556 | 20,854 | 14,257 |
| h3 | 60,558 | 31,543 | 24,745 | 22,598 | 10,421 |
| Nest + Express | 38,974 | 17,276 | 17,773 | 15,041 | 9,334 |
| Nest + Fastify | 52,944 | 23,990 | 21,727 | 18,779 | 11,699 |
| Nest + NodeAdapter | 57,438 | 26,759 | 23,645 | 18,002 | 12,038 |

### Docker Bun — endpoint classes (req/s, closed model, 1 repetition)

| Implementation | health | auth-me | catalog | orders-read | orders-write |
|---|---|---|---|---|---|
| node:http | 69,758 | 51,285 | 27,583 | 40,880 | 26,444 |
| Bun.serve | 89,118 | 63,516 | 32,622 | 53,132 | 33,266 |
| Express | 60,145 | 42,406 | 22,827 | 33,605 | 16,916 |
| Fastify | 71,972 | 52,299 | 28,878 | 41,180 | 25,142 |
| Hono | 78,874 | 54,586 | 29,695 | 43,508 | 25,952 |
| Elysia | 84,118 | 59,391 | 33,372 | 49,387 | 32,957 |
| h3 | 76,181 | 54,649 | 28,989 | 42,799 | 15,276 |
| Nest + Express | 47,729 | 31,199 | 19,607 | 23,585 | 12,381 |
| Nest + Fastify | 53,484 | 34,178 | 22,354 | 26,303 | 14,469 |
| Nest + NodeAdapter | 61,094 | 38,490 | 24,430 | 28,954 | 15,895 |

### Docker — open model, fixed 5,000 req/s (equal load)

Latency from the intended send time (coordinated-omission corrected), ms; CPU — server CPU µs per request; cores — mean server utilisation.

| Configuration | req/s | p50 | p90 | p99 | p99.9 | CPU µs/request | cores | CV p99 / CV CPU, % | validity |
|---|---|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 5 000 | 0.11 | 0.20 | 1.17 | 2.77 | 87.1 | 0.44 | — / — | ok |
| node:http @ Node 26 | 5 000 | 0.11 | 0.23 | 1.25 | 2.41 | 83.0 | 0.42 | — / — | ok |
| node:http @ Bun | 5 000 | 0.10 | 0.24 | 1.35 | 2.46 | 74.5 | 0.37 | — / — | ok |
| Bun.serve @ Bun | 5 000 | 0.09 | 0.19 | 1.28 | 2.21 | 65.5 | 0.33 | — / — | ok |
| uWebSockets.js @ Node 24 | 5 000 | 0.09 | 0.19 | 1.19 | 2.10 | 63.5 | 0.32 | — / — | ok |
| uWebSockets.js @ Node 26 | 5 000 | 0.09 | 0.18 | 1.23 | 2.59 | 65.6 | 0.33 | — / — | ok |
| ultimate-express @ Node 24 | 5 000 | 0.12 | 0.37 | 1.65 | 4.72 | 97.5 | 0.49 | — / — | ok |
| ultimate-express @ Node 26 | 5 000 | 0.14 | 0.77 | 2.60 | 10.55 | 111.0 | 0.55 | — / — | ok |
| Express @ Node 24 | 5 000 | 0.13 | 0.24 | 1.14 | 1.90 | 105.5 | 0.53 | — / — | ok |
| Express @ Node 26 | 5 000 | 0.12 | 0.25 | 1.22 | 2.27 | 101.5 | 0.51 | — / — | ok |
| Express @ Bun | 5 000 | 0.11 | 0.31 | 1.46 | 2.60 | 90.3 | 0.45 | — / — | ok |
| Fastify @ Node 24 | 5 000 | 0.11 | 0.21 | 1.08 | 1.81 | 84.5 | 0.42 | — / — | ok |
| Fastify @ Node 26 | 5 000 | 0.11 | 0.19 | 1.15 | 2.18 | 83.9 | 0.42 | — / — | ok |
| Fastify @ Bun | 5 000 | 0.10 | 0.23 | 1.35 | 2.57 | 77.3 | 0.39 | — / — | ok |
| Hono @ Node 24 | 5 000 | 0.13 | 0.45 | 1.63 | 3.19 | 111.6 | 0.56 | — / — | ok |
| Hono @ Node 26 | 5 000 | 0.14 | 0.44 | 1.75 | 4.18 | 108.3 | 0.54 | — / — | ok |
| Hono @ Bun | 5 000 | 0.10 | 0.21 | 1.33 | 2.83 | 73.5 | 0.37 | — / — | ok |
| Elysia @ Node 24 | 5 000 | 0.17 | 0.37 | 1.33 | 2.76 | 96.8 | 0.48 | — / — | ok |
| Elysia @ Node 26 | 5 000 | 0.13 | 0.28 | 1.43 | 3.14 | 98.9 | 0.49 | — / — | ok |
| Elysia @ Bun | 5 000 | 0.09 | 0.22 | 1.32 | 2.25 | 71.0 | 0.36 | — / — | ok |
| h3 @ Node 24 | 5 000 | 0.13 | 0.43 | 1.68 | 4.30 | 110.1 | 0.55 | — / — | ok |
| h3 @ Node 26 | 5 000 | 0.12 | 0.38 | 1.69 | 3.33 | 106.3 | 0.53 | — / — | ok |
| h3 @ Bun | 5 000 | 0.11 | 0.43 | 1.38 | 2.66 | 87.5 | 0.44 | — / — | ok |
| Nest + Express @ Node 24 | 5 000 | 0.15 | 0.48 | 1.70 | 9.90 | 122.5 | 0.61 | — / — | ok |
| Nest + Express @ Node 26 | 5 000 | 0.14 | 0.31 | 1.33 | 4.89 | 116.9 | 0.58 | — / — | ok |
| Nest + Express @ Bun | 5 000 | 0.14 | 0.55 | 1.87 | 7.64 | 105.1 | 0.53 | — / — | ok |
| Nest + Fastify @ Node 24 | 5 000 | 0.13 | 0.43 | 1.52 | 3.09 | 113.7 | 0.57 | — / — | ok |
| Nest + Fastify @ Node 26 | 5 000 | 0.13 | 0.29 | 1.34 | 6.96 | 102.9 | 0.51 | — / — | ok |
| Nest + Fastify @ Bun | 5 000 | 0.12 | 0.47 | 1.73 | 3.98 | 100.4 | 0.50 | — / — | ok |
| Nest + NodeAdapter @ Node 24 | 5 000 | 0.14 | 0.32 | 1.32 | 6.36 | 107.2 | 0.54 | — / — | ok |
| Nest + NodeAdapter @ Node 26 | 5 000 | 0.12 | 0.27 | 1.35 | 5.04 | 103.9 | 0.52 | — / — | ok |
| Nest + NodeAdapter @ Bun | 5 000 | 0.12 | 0.46 | 1.75 | 3.70 | 96.5 | 0.48 | — / — | ok |

### Docker — open model, 70 % of the own maximum

Latency from the intended send time (coordinated-omission corrected), ms; CPU — server CPU µs per request; cores — mean server utilisation.

| Configuration | req/s | p50 | p90 | p99 | p99.9 | CPU µs/request | cores | CV p99 / CV CPU, % | validity |
|---|---|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 11,749 | 0.15 | 1.21 | 4.23 | 15.46 | 70.4 | 0.83 | 5.7 / 0.5 | ok |
| node:http @ Node 26 | 12,794 | 0.12 | 1.34 | 4.45 | 8.64 | 66.8 | 0.86 | 11.4 / 0.5 | ok |
| node:http @ Bun | 14,273 | 0.13 | 1.62 | 4.71 | 11.70 | 58.4 | 0.83 | 1.4 / 0.2 | ok |
| Bun.serve @ Bun | 17,454 | 0.14 | 1.67 | 5.65 | 15.91 | 47.8 | 0.83 | 8.8 / 1.2 | ok |
| uWebSockets.js @ Node 24 | 17,612 | 0.11 | 1.36 | 5.46 | 14.77 | 47.7 | 0.84 | 14.0 / 1.2 | ok |
| uWebSockets.js @ Node 26 | 17,733 | 0.15 | 1.55 | 8.86 | 27.11 | 47.6 | 0.84 | 34.0 / 1.8 | ok |
| ultimate-express @ Node 24 | 10,539 | 0.14 | 1.64 | 7.04 | 20.93 | 81.5 | 0.86 | 3.0 / 1.9 | ok |
| ultimate-express @ Node 26 | 10,065 | 0.19 | 2.36 | 11.04 | 19.93 | 95.8 | 0.96 | 26.7 / 1.1 | ok |
| Express @ Node 24 | 8,952 | 0.16 | 0.94 | 3.01 | 7.95 | 90.3 | 0.81 | 15.0 / 0.1 | ok |
| Express @ Node 26 | 9,505 | 0.13 | 0.90 | 2.42 | 5.37 | 86.3 | 0.82 | 16.1 / 0.4 | ok |
| Express @ Bun | 11,036 | 0.14 | 1.42 | 4.20 | 8.66 | 75.0 | 0.83 | 20.7 / 1.2 | ok |
| Fastify @ Node 24 | 12,035 | 0.14 | 1.09 | 4.95 | 18.06 | 68.9 | 0.83 | 0.3 / 0.9 | ok |
| Fastify @ Node 26 | 12,762 | 0.13 | 1.00 | 5.21 | 14.80 | 63.8 | 0.81 | 64.9 / 3.3 | ok |
| Fastify @ Bun | 14,063 | 0.14 | 1.66 | 5.23 | 9.98 | 59.5 | 0.84 | 24.5 / 3.1 | ok |
| Hono @ Node 24 | 8,526 | 0.17 | 1.27 | 4.57 | 10.94 | 99.3 | 0.85 | 12.4 / 1.6 | ok |
| Hono @ Node 26 | 8,999 | 0.17 | 1.43 | 7.71 | 18.24 | 94.3 | 0.85 | 2.6 / 0.4 | ok |
| Hono @ Bun | 15,034 | 0.12 | 1.59 | 5.06 | 8.85 | 56.5 | 0.85 | 9.7 / 1.0 | ok |
| Elysia @ Node 24 | 9,454 | 0.14 | 1.10 | 3.56 | 13.63 | 88.5 | 0.84 | 2.7 / 1.6 | ok |
| Elysia @ Node 26 | 9,813 | 0.14 | 1.04 | 4.05 | 9.63 | 85.4 | 0.84 | 25.6 / 0.8 | ok |
| Elysia @ Bun | 16,715 | 0.19 | 2.01 | 6.37 | 16.99 | 51.2 | 0.86 | 11.4 / 0.9 | ok |
| h3 @ Node 24 | 8,884 | 0.15 | 1.21 | 7.23 | 17.64 | 94.1 | 0.84 | 42.5 / 0.5 | ok |
| h3 @ Node 26 | 9,450 | 0.14 | 1.08 | 5.71 | 20.76 | 87.9 | 0.83 | 18.4 / 0.9 | ok |
| h3 @ Bun | 12,351 | 0.15 | 1.39 | 4.39 | 8.32 | 68.0 | 0.84 | 17.3 / 1.3 | ok |
| Nest + Express @ Node 24 | 7,311 | 0.17 | 1.07 | 3.64 | 11.59 | 112.1 | 0.82 | 29.2 / 1.0 | ok |
| Nest + Express @ Node 26 | 7,774 | 0.16 | 0.90 | 3.55 | 22.81 | 104.2 | 0.81 | 6.1 / 0.2 | ok |
| Nest + Express @ Bun | 9,044 | 0.15 | 1.53 | 4.84 | 17.83 | 91.6 | 0.83 | 13.8 / 1.5 | ok |
| Nest + Fastify @ Node 24 | 8,269 | 0.16 | 1.27 | 3.97 | 9.97 | 100.6 | 0.83 | 1.9 / 1.7 | ok |
| Nest + Fastify @ Node 26 | 9,173 | 0.17 | 1.01 | 5.12 | 21.26 | 88.1 | 0.81 | 28.9 / 0.8 | ok |
| Nest + Fastify @ Bun | 10,178 | 0.18 | 1.62 | 5.17 | 12.39 | 81.2 | 0.83 | 18.7 / 0.8 | ok |
| Nest + NodeAdapter @ Node 24 | 8,579 | 0.15 | 1.07 | 3.83 | 17.43 | 94.5 | 0.81 | 7.7 / 0.3 | ok |
| Nest + NodeAdapter @ Node 26 | 9,313 | 0.16 | 0.96 | 4.06 | 18.16 | 87.5 | 0.81 | 5.4 / 0.9 | ok |
| Nest + NodeAdapter @ Bun | 10,888 | 0.16 | 1.60 | 4.82 | 9.54 | 76.1 | 0.83 | 4.9 / 1.9 | ok |

### Docker — cost of error paths (mixed, 5,000 req/s, p50 per class)

At moderate load p50 ≈ service time. Successful: GET /products/:id, GET /orders/:id, GET /me. Errors: 400 (invalid order), 401, 403, 404 (product), 404 (foreign order).

| Configuration | success p50, µs | errors p50, µs | errors / success | POST /orders [400] µs | GET /orders [401] µs | GET /admin/stats [403] µs | GET /products/:id [404] µs | GET /orders/:id [404] µs |
|---|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 88 | 105 | ×1.19 | 147 | 86 | 103 | 84 | 103 |
| node:http @ Node 26 | 84 | 102 | ×1.21 | 143 | 85 | 100 | 81 | 102 |
| node:http @ Bun | 74 | 88 | ×1.19 | 126 | 75 | 85 | 72 | 83 |
| Bun.serve @ Bun | 63 | 77 | ×1.21 | 110 | 64 | 74 | 62 | 74 |
| uWebSockets.js @ Node 24 | 70 | 87 | ×1.24 | 125 | 69 | 85 | 70 | 87 |
| uWebSockets.js @ Node 26 | 71 | 89 | ×1.26 | 127 | 71 | 87 | 70 | 90 |
| ultimate-express @ Node 24 | 94 | 121 | ×1.29 | 170 | 96 | 118 | 99 | 122 |
| ultimate-express @ Node 26 | 105 | 136 | ×1.29 | 190 | 110 | 131 | 112 | 136 |
| Express @ Node 24 | 101 | 127 | ×1.26 | 176 | 104 | 126 | 108 | 123 |
| Express @ Node 26 | 101 | 128 | ×1.27 | 179 | 104 | 126 | 109 | 124 |
| Express @ Bun | 83 | 104 | ×1.26 | 148 | 87 | 101 | 89 | 96 |
| Fastify @ Node 24 | 88 | 111 | ×1.26 | 155 | 91 | 108 | 90 | 110 |
| Fastify @ Node 26 | 85 | 107 | ×1.25 | 150 | 89 | 103 | 85 | 106 |
| Fastify @ Bun | 74 | 90 | ×1.22 | 128 | 76 | 83 | 75 | 88 |
| Hono @ Node 24 | 99 | 129 | ×1.30 | 204 | 102 | 124 | 96 | 119 |
| Hono @ Node 26 | 103 | 137 | ×1.33 | 219 | 108 | 129 | 102 | 126 |
| Hono @ Bun | 71 | 86 | ×1.22 | 122 | 73 | 83 | 71 | 83 |
| Elysia @ Node 24 | 144 | 206 | ×1.43 | 250 | 183 | 207 | 185 | 207 |
| Elysia @ Node 26 | 101 | 155 | ×1.53 | 192 | 137 | 154 | 133 | 157 |
| Elysia @ Bun | 68 | 86 | ×1.25 | 119 | 73 | 83 | 71 | 82 |
| h3 @ Node 24 | 98 | 148 | ×1.50 | 206 | 129 | 147 | 117 | 140 |
| h3 @ Node 26 | 98 | 145 | ×1.48 | 202 | 128 | 142 | 114 | 137 |
| h3 @ Bun | 76 | 117 | ×1.53 | 159 | 104 | 117 | 96 | 107 |
| Nest + Express @ Node 24 | 118 | 143 | ×1.21 | 202 | 119 | 144 | 112 | 137 |
| Nest + Express @ Node 26 | 113 | 139 | ×1.23 | 199 | 114 | 139 | 108 | 133 |
| Nest + Express @ Bun | 104 | 133 | ×1.27 | 212 | 110 | 126 | 100 | 115 |
| Nest + Fastify @ Node 24 | 107 | 133 | ×1.25 | 187 | 110 | 136 | 105 | 129 |
| Nest + Fastify @ Node 26 | 107 | 133 | ×1.24 | 185 | 111 | 135 | 104 | 129 |
| Nest + Fastify @ Bun | 90 | 115 | ×1.28 | 170 | 98 | 113 | 90 | 106 |
| Nest + NodeAdapter @ Node 24 | 109 | 139 | ×1.27 | 192 | 117 | 144 | 108 | 133 |
| Nest + NodeAdapter @ Node 26 | 101 | 129 | ×1.27 | 184 | 107 | 130 | 98 | 124 |
| Nest + NodeAdapter @ Bun | 88 | 113 | ×1.28 | 172 | 94 | 107 | 87 | 103 |

### Docker — memory and cold start

Idle RSS — median of the cold starts; peak — maximum over all mixed repetitions (closed model); post — 3 s after the load. Cold start — from process/container start to the first 200 response, and to `listen` inside the process.

| Configuration | Idle RSS, MiB | Peak RSS, MiB | Post-load RSS, MiB | Start to first 200, ms | In-process start, ms |
|---|---|---|---|---|---|
| node:http @ Node 24 | 87.6 | 134 | 133 | 278 | 107 |
| node:http @ Node 26 | 88.8 | 122 | 118 | 272 | 107 |
| node:http @ Bun | 55.1 | 106 | 88 | 228 | 57 |
| Bun.serve @ Bun | 52.0 | 84 | 70 | 217 | 49 |
| uWebSockets.js @ Node 24 | 80.6 | 119 | 117 | 260 | 93 |
| uWebSockets.js @ Node 26 | 80.1 | 104 | 101 | 260 | 91 |
| ultimate-express @ Node 24 | 101.7 | 142 | 139 | 312 | 142 |
| ultimate-express @ Node 26 | 98.2 | 122 | 120 | 312 | 137 |
| Express @ Node 24 | 96.5 | 138 | 136 | 335 | 159 |
| Express @ Node 26 | 97.1 | 127 | 123 | 319 | 154 |
| Express @ Bun | 64.0 | 127 | 100 | 281 | 111 |
| Fastify @ Node 24 | 95.1 | 143 | 141 | 353 | 180 |
| Fastify @ Node 26 | 95.0 | 126 | 122 | 348 | 175 |
| Fastify @ Bun | 67.6 | 132 | 104 | 325 | 152 |
| Hono @ Node 24 | 92.2 | 158 | 154 | 301 | 127 |
| Hono @ Node 26 | 94.1 | 143 | 134 | 300 | 127 |
| Hono @ Bun | 53.4 | 98 | 74 | 217 | 52 |
| Elysia @ Node 24 | 100.4 | 149 | 147 | 369 | 199 |
| Elysia @ Node 26 | 98.6 | 131 | 126 | 377 | 199 |
| Elysia @ Bun | 59.3 | 94 | 78 | 257 | 80 |
| h3 @ Node 24 | 88.7 | 147 | 144 | 288 | 119 |
| h3 @ Node 26 | 89.7 | 131 | 126 | 293 | 122 |
| h3 @ Bun | 54.5 | 87 | 70 | 233 | 57 |
| Nest + Express @ Node 24 | 116.5 | 166 | 161 | 517 | 343 |
| Nest + Express @ Node 26 | 113.7 | 152 | 142 | 516 | 334 |
| Nest + Express @ Bun | 83.2 | 156 | 132 | 381 | 207 |
| Nest + Fastify @ Node 24 | 119.8 | 173 | 164 | 540 | 365 |
| Nest + Fastify @ Node 26 | 116.8 | 156 | 148 | 530 | 363 |
| Nest + Fastify @ Bun | 85.5 | 160 | 129 | 419 | 244 |
| Nest + NodeAdapter @ Node 24 | 117.5 | 167 | 162 | 519 | 346 |
| Nest + NodeAdapter @ Node 26 | 114.9 | 150 | 143 | 505 | 334 |
| Nest + NodeAdapter @ Bun | 83.1 | 157 | 126 | 379 | 197 |

### Docker — warm-up convergence (30 s) from per-second mixed series

Last 5 s of the warm-up vs. the mean of the measurement window, and first vs. last 5 s of the window (maximum |%| over repetitions). Configurations whose last warm-up seconds differ from the window by more than 3 %: none.

| Configuration | end of warm-up vs. window, max |%| | window start vs. end, max |%| |
|---|---|---|
| nestjs-node@bun-docker | 2.4 | 1.0 |
| express@bun-docker | 2.0 | 2.2 |
| nestjs-fastify@bun-docker | 1.7 | 1.5 |
| fastify@node24-docker | 1.6 | 1.7 |
| node-http@bun-docker | 1.5 | 1.9 |
| nestjs-node@node24-docker | 1.4 | 2.3 |
| uwebsockets@node24-docker | 1.4 | 1.3 |
| h3@bun-docker | 1.4 | 1.1 |
| ultimate-express@node26-docker | 1.3 | 1.5 |
| ultimate-express@node24-docker | 1.3 | 3.9 |
| express@node26-docker | 1.3 | 1.3 |
| elysia@bun-docker | 1.2 | 5.0 |

## Native Linux

### Native Linux — mixed, closed model, 64 connections: throughput

Median across repetitions (req/s); CV between repetitions in parentheses. ≥ — lower bound (generator or server not saturated), ✗ — invalid, ~ — in-run drift > 5 %.

| Implementation | Node 24 | Bun |
|---|---|---|
| node:http | 18,911 (0.5 %) | 22,783 (1.3 %) |
| Bun.serve | — | 26,366 (2.1 %) |
| uWebSockets.js | 28,357 (0.7 %) | — |
| ultimate-express | 16,431 (2.5 %) | — |
| Express | 13,971 (0.9 %) | 17,572 (0.9 %) |
| Fastify | 18,943 (1.6 %) | 22,302 (2.1 %) |
| Hono | 13,372 (1.1 %) | 23,522 (2.2 %) |
| Elysia | 14,608 (0.5 %) | 26,060 (1.4 %) |
| h3 | 13,921 (1.4 %) | 19,709 (0.9 %) |
| Nest + Express | 11,671 (0.6 %) | 14,294 (1.4 %) |
| Nest + Fastify | 13,579 (0.4 %) | 15,937 (0.5 %) |
| Nest + NodeAdapter | 14,002 (1.4 %) | 16,962 (1.8 %) |

### Native Linux — framework overhead relative to the baseline of the same runtime (mixed)

Throughput relative to node:http on the same runtime (for Bun also relative to Bun.serve). ΔCPU — difference in server CPU µs per request at a fixed 5,000 req/s.

| Implementation | Node 24: vs node:http / ΔCPU | Bun: vs node:http / ΔCPU |
|---|---|---|
| node:http | -0 % / 0.0 µs | -0 % / 0.0 µs |
| Bun.serve | — | +16 % / -7.6 µs |
| uWebSockets.js | +50 % / -20.1 µs | — |
| ultimate-express | -13 % / +13.7 µs | — |
| Express | -26 % / +17.1 µs | -23 % / +16.9 µs |
| Fastify | +0 % / -0.2 µs | -2 % / +3.2 µs |
| Hono | -29 % / +19.5 µs | +3 % / -0.5 µs |
| Elysia | -23 % / +15.6 µs | +14 % / -4.7 µs |
| h3 | -26 % / +17.7 µs | -13 % / +5.2 µs |
| Nest + Express | -38 % / +28.9 µs | -37 % / +33.0 µs |
| Nest + Fastify | -28 % / +20.7 µs | -30 % / +23.7 µs |
| Nest + NodeAdapter | -26 % / +18.6 µs | -26 % / +17.3 µs |

| Implementation (Bun) | Throughput relative to Bun.serve |
|---|---|
| node:http | -14 % |
| Bun.serve | 0 % |
| Express | -33 % |
| Fastify | -15 % |
| Hono | -11 % |
| Elysia | -1 % |
| h3 | -25 % |
| Nest + Express | -46 % |
| Nest + Fastify | -40 % |
| Nest + NodeAdapter | -36 % |

### Native Linux — open model, fixed 5,000 req/s (equal load)

Latency from the intended send time (coordinated-omission corrected), ms; CPU — server CPU µs per request; cores — mean server utilisation.

| Configuration | req/s | p50 | p90 | p99 | p99.9 | CPU µs/request | cores | CV p99 / CV CPU, % | validity |
|---|---|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 5 000 | 0.10 | 0.16 | 1.06 | 1.78 | 82.0 | 0.41 | — / — | ok |
| node:http @ Bun | 5 000 | 0.09 | 0.19 | 1.29 | 2.14 | 71.7 | 0.36 | — / — | ok |
| Bun.serve @ Bun | 5 000 | 0.08 | 0.18 | 1.29 | 2.20 | 64.1 | 0.32 | — / — | ok |
| uWebSockets.js @ Node 24 | 5 000 | 0.08 | 0.16 | 1.20 | 1.93 | 61.9 | 0.31 | — / — | ok |
| ultimate-express @ Node 24 | 5 000 | 0.11 | 0.61 | 8.76 | 13.01 | 95.7 | 0.48 | — / — | ok |
| Express @ Node 24 | 5 000 | 0.12 | 0.21 | 1.11 | 1.92 | 99.1 | 0.50 | — / — | ok |
| Express @ Bun | 5 000 | 0.10 | 0.29 | 1.39 | 2.42 | 88.6 | 0.44 | — / — | ok |
| Fastify @ Node 24 | 5 000 | 0.10 | 0.17 | 1.07 | 2.84 | 81.8 | 0.41 | — / — | ok |
| Fastify @ Bun | 5 000 | 0.09 | 0.23 | 1.35 | 2.29 | 74.9 | 0.37 | — / — | ok |
| Hono @ Node 24 | 5 000 | 0.13 | 0.35 | 1.66 | 3.52 | 101.5 | 0.51 | — / — | ok |
| Hono @ Bun | 5 000 | 0.09 | 0.20 | 1.26 | 2.07 | 71.1 | 0.36 | — / — | ok |
| Elysia @ Node 24 | 5 000 | 0.12 | 0.20 | 1.17 | 2.20 | 97.6 | 0.49 | — / — | ok |
| Elysia @ Bun | 5 000 | 0.08 | 0.19 | 1.27 | 2.14 | 66.9 | 0.33 | — / — | ok |
| h3 @ Node 24 | 5 000 | 0.11 | 0.27 | 1.68 | 17.28 | 99.7 | 0.50 | — / — | ok |
| h3 @ Bun | 5 000 | 0.09 | 0.20 | 1.12 | 1.77 | 76.9 | 0.38 | — / — | ok |
| Nest + Express @ Node 24 | 5 000 | 0.13 | 0.23 | 1.05 | 2.13 | 110.9 | 0.55 | — / — | ok |
| Nest + Express @ Bun | 5 000 | 0.12 | 0.47 | 1.55 | 2.75 | 104.7 | 0.52 | — / — | ok |
| Nest + Fastify @ Node 24 | 5 000 | 0.12 | 0.20 | 1.07 | 2.26 | 102.7 | 0.51 | — / — | ok |
| Nest + Fastify @ Bun | 5 000 | 0.11 | 0.34 | 1.48 | 3.23 | 95.4 | 0.48 | — / — | ok |
| Nest + NodeAdapter @ Node 24 | 5 000 | 0.12 | 0.19 | 0.97 | 1.65 | 100.6 | 0.50 | — / — | ok |
| Nest + NodeAdapter @ Bun | 5 000 | 0.10 | 0.25 | 1.39 | 2.60 | 89.0 | 0.45 | — / — | ok |

### Native Linux — memory and cold start

Idle RSS — median of the cold starts; peak — maximum over all mixed repetitions (closed model); post — 3 s after the load. Cold start — from process/container start to the first 200 response, and to `listen` inside the process.

| Configuration | Idle RSS, MiB | Peak RSS, MiB | Post-load RSS, MiB | Start to first 200, ms | In-process start, ms |
|---|---|---|---|---|---|
| node:http @ Node 24 | 88.1 | 218 | 217 | 118 | 104 |
| node:http @ Bun | 55.2 | 130 | 92 | 64 | 54 |
| Bun.serve @ Bun | 52.3 | 98 | 74 | 57 | 49 |
| uWebSockets.js @ Node 24 | 81.5 | 204 | 202 | 95 | 88 |
| ultimate-express @ Node 24 | 104.1 | 299 | 296 | 144 | 133 |
| Express @ Node 24 | 96.6 | 226 | 226 | 159 | 148 |
| Express @ Bun | 64.5 | 143 | 115 | 111 | 99 |
| Fastify @ Node 24 | 95.9 | 231 | 225 | 176 | 166 |
| Fastify @ Bun | 68.0 | 148 | 107 | 155 | 141 |
| Hono @ Node 24 | 93.0 | 365 | 359 | 135 | 121 |
| Hono @ Bun | 53.4 | 114 | 76 | 58 | 49 |
| Elysia @ Node 24 | 99.8 | 232 | 232 | 200 | 186 |
| Elysia @ Bun | 59.6 | 111 | 81 | 86 | 74 |
| h3 @ Node 24 | 89.8 | 270 | 267 | 131 | 117 |
| h3 @ Bun | 54.7 | 94 | 72 | 64 | 55 |
| Nest + Express @ Node 24 | 114.2 | 267 | 267 | 323 | 310 |
| Nest + Express @ Bun | 83.4 | 191 | 136 | 203 | 185 |
| Nest + Fastify @ Node 24 | 121.5 | 260 | 258 | 344 | 331 |
| Nest + Fastify @ Bun | 85.8 | 181 | 133 | 247 | 231 |
| Nest + NodeAdapter @ Node 24 | 120.6 | 287 | 271 | 324 | 313 |
| Nest + NodeAdapter @ Bun | 83.4 | 188 | 136 | 203 | 186 |

### Native Linux — warm-up convergence (20 s) from per-second mixed series

Last 5 s of the warm-up vs. the mean of the measurement window, and first vs. last 5 s of the window (maximum |%| over repetitions). Configurations whose last warm-up seconds differ from the window by more than 3 %: none.

| Configuration | end of warm-up vs. window, max |%| | window start vs. end, max |%| |
|---|---|---|
| express@bun-native | 1.5 | 2.9 |
| ultimate-express@node24-native | 1.3 | 1.7 |
| node-http@bun-native | 1.2 | 0.9 |
| elysia@bun-native | 1.1 | 2.9 |
| h3@bun-native | 1.1 | 1.1 |
| elysia@node24-native | 1.0 | 0.7 |
| nestjs-express@bun-native | 0.9 | 1.0 |
| nestjs-node@bun-native | 0.8 | 1.1 |
| fastify@node24-native | 0.7 | 1.2 |
| bun-serve@bun-native | 0.7 | 1.2 |
| hono@bun-native | 0.6 | 2.7 |
| hono@node24-native | 0.6 | 0.8 |

### Docker and native on the same machine (indicative; environments are not compared directly)

Native Linux and Docker run in the same Linux system on the same vCPUs: the ratio reflects the container environment (veth/bridge network path, memory limit, cgroup accounting, generator placement), not the framework.

| Configuration | Docker req/s | Native req/s | Native / Docker | CPU @5k Docker | CPU @5k native | p99 @5k Docker | p99 @5k native |
|---|---|---|---|---|---|---|---|
| node:http @ Node 24 | 16,785 | 18,911 | ×1.13 | 87.1 | 82.0 | 1.17 | 1.06 |
| node:http @ Bun | 20,390 | 22,783 | ×1.12 | 74.5 | 71.7 | 1.35 | 1.29 |
| Bun.serve @ Bun | 24,935 | 26,366 | ×1.06 | 65.5 | 64.1 | 1.28 | 1.29 |
| uWebSockets.js @ Node 24 | 25,159 | 28,357 | ×1.13 | 63.5 | 61.9 | 1.19 | 1.20 |
| ultimate-express @ Node 24 | 14,963 | 16,431 | ×1.10 | 97.5 | 95.7 | 1.65 | 8.76 |
| Express @ Node 24 | 12,789 | 13,971 | ×1.09 | 105.5 | 99.1 | 1.14 | 1.11 |
| Express @ Bun | 15,765 | 17,572 | ×1.11 | 90.3 | 88.6 | 1.46 | 1.39 |
| Fastify @ Node 24 | 17,194 | 18,943 | ×1.10 | 84.5 | 81.8 | 1.08 | 1.07 |
| Fastify @ Bun | 20,090 | 22,302 | ×1.11 | 77.3 | 74.9 | 1.35 | 1.35 |
| Hono @ Node 24 | 12,180 | 13,372 | ×1.10 | 111.6 | 101.5 | 1.63 | 1.66 |
| Hono @ Bun | 21,477 | 23,522 | ×1.10 | 73.5 | 71.1 | 1.33 | 1.26 |
| Elysia @ Node 24 | 13,506 | 14,608 | ×1.08 | 96.8 | 97.6 | 1.33 | 1.17 |
| Elysia @ Bun | 23,795 | 26,060 | ×1.10 | 71.0 | 66.9 | 1.32 | 1.27 |
| h3 @ Node 24 | 12,691 | 13,921 | ×1.10 | 110.1 | 99.7 | 1.68 | 1.68 |
| h3 @ Bun | 17,644 | 19,709 | ×1.12 | 87.5 | 76.9 | 1.38 | 1.12 |
| Nest + Express @ Node 24 | 10,445 | 11,671 | ×1.12 | 122.5 | 110.9 | 1.70 | 1.05 |
| Nest + Express @ Bun | 12,919 | 14,294 | ×1.11 | 105.1 | 104.7 | 1.87 | 1.55 |
| Nest + Fastify @ Node 24 | 11,813 | 13,579 | ×1.15 | 113.7 | 102.7 | 1.52 | 1.07 |
| Nest + Fastify @ Bun | 14,539 | 15,937 | ×1.10 | 100.4 | 95.4 | 1.73 | 1.48 |
| Nest + NodeAdapter @ Node 24 | 12,255 | 14,002 | ×1.14 | 107.2 | 100.6 | 1.32 | 0.97 |
| Nest + NodeAdapter @ Bun | 15,554 | 16,962 | ×1.09 | 96.5 | 89.0 | 1.75 | 1.39 |

### Static metrics

| Implementation | Framework LOC | direct dependencies | installed packages | prod node_modules, MiB | app layer in image, MiB | tsc build, ms |
|---|---|---|---|---|---|---|
| node:http | 224 | 0 | 1 | 5.9 | 8.8 | 101 |
| Bun.serve | 163 | 0 | 1 | 5.9 | 8.8 | 123 |
| uWebSockets.js | 281 | 1 | 2 | 96.1 | 130.9 | 98 |
| ultimate-express | 158 | 1 | 63 | 101.2 | 139.8 | 111 |
| Express | 171 | 1 | 66 | 8.1 | 14.1 | 112 |
| Fastify | 223 | 1 | 49 | 14.1 | 25.5 | 258 |
| Hono | 192 | 2 | 3 | 7.3 | 13.1 | 207 |
| Elysia | 211 | 3 | 21 | 10.0 | 18.9 | 162 |
| h3 | 206 | 1 | 5 | 7.0 | 10.6 | 110 |
| Nest + Express | 23 + 384 | 5 | 96 | 15.3 | 33.5 | 125 |
| Nest + Fastify | 38 + 384 | 5 | 150 | 24.1 | 51.5 | 220 |
| Nest + NodeAdapter | 21 + 384 | 5 | 112 | 16.7 | 36.6 | 125 |
