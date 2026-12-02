# Results: curves

Generated 2026-12-02T06:20:57.422Z. Medians across repetitions unless noted.

## Functional contract

| Target | Result | Tests | Duration |
|---|---|---|---|

## Cold start and idle memory

| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |
|---|---|---|---|---|

## mixed-open-50pct — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 12,467 / 12,467 | —% / —% | 0.0% | 0.09 | 1.27 | 2.61 | 8.68 | 52.8 | 0.66 | 52 → 82 → 69 | 0.00% | 37 µs |
| node-http@node24-docker | 1 | 8,392 / 8,392 | —% / —% | 0.0% | 0.11 | 0.98 | 1.80 | 7.83 | 80.0 | 0.67 | 88 → 128 → 127 | 0.00% | 27 µs |
| nestjs-node@node24-docker | 1 | 6,128 / 6,128 | —% / —% | 0.0% | 0.14 | 1.00 | 1.64 | 2.92 | 103.8 | 0.64 | 117 → 154 → 154 | 0.00% | 20 µs |
| hono@node24-docker | 1 | 6,090 / 6,090 | —% / —% | 0.0% | 0.13 | 1.13 | 2.33 | 12.32 | 109.0 | 0.66 | 93 → 150 → 150 | 0.00% | 22 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker 0.0% / 0.0%; node-http@node24-docker 0.0% / 0.0%; nestjs-node@node24-docker 0.0% / 0.0%; hono@node24-docker 0.0% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-docker 0.28%; node-http@node24-docker 0.10%; nestjs-node@node24-docker 0.00%; hono@node24-docker 0.20%.

## mixed-open-85pct — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 21,194 / 21,194 | —% / —% | 0.0% | 0.78 | 7.33 | 13.18 | 28.09 | 44.9 | 0.95 | 52 → 84 → 69 | 0.00% | 239 µs |
| node-http@node24-docker | 1 | 14,267 / 14,267 | —% / —% | 0.0% | 0.68 | 6.68 | 12.86 | 18.27 | 66.4 | 0.95 | 87 → 132 → 132 | 0.00% | 66 µs |
| nestjs-node@node24-docker | 1 | 10,417 / 10,417 | —% / —% | 0.0% | 0.55 | 8.36 | 16.57 | 31.02 | 90.7 | 0.94 | 117 → 154 → 154 | 0.00% | 33 µs |
| hono@node24-docker | 1 | 10,353 / 10,353 | —% / —% | 0.0% | 0.83 | 9.89 | 21.89 | 29.34 | 94.6 | 0.98 | 91 → 146 → 145 | 0.00% | 31 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker 0.0% / 0.0%; node-http@node24-docker 0.0% / 0.0%; nestjs-node@node24-docker 0.0% / 0.0%; hono@node24-docker 0.0% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-docker 16.27%; node-http@node24-docker 8.81%; nestjs-node@node24-docker 7.99%; hono@node24-docker 9.62%.

## mixed-open-95pct — scenario `mixed`, open model (constant arrival rate, coordinated-omission corrected)

| Target | n | Offered / achieved req/s | CV p99 / CV CPU (runs) | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | Gen lag p99 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bun-serve@bun-docker | 1 | 23,688 / 23,688 | —% / —% | 0.0% | 1267.71 | 1765.38 | 1824.77 | 1833.98 | 42.9 | 1.02 | 52 → 83 → 68 | 0.00% | 0 µs |
| node-http@node24-docker | 1 | 15,945 / 15,945 | —% / —% | 0.0% | 888.83 | 1356.80 | 1384.45 | 1393.66 | 63.3 | 1.01 | 87 → 130 → 130 | 0.00% | 0 µs |
| nestjs-node@node24-docker | 1 | 11,643 / 11,643 | —% / —% | 0.0% | 40.70 | 870.91 | 895.49 | 910.34 | 86.7 | 1.01 | 118 → 156 → 156 | 0.00% | 32 µs |
| hono@node24-docker | 1 | 11,571 / 11,571 | —% / —% | 0.0% | 725.50 | 1152.00 | 1181.69 | 1191.93 | 91.1 | 1.05 | 92 → 150 → 150 | 0.00% | 50 µs |

In-run drift (first 5 s vs last 5 s of the window, median / worst rep): bun-serve@bun-docker 0.0% / 0.0%; node-http@node24-docker 0.0% / 0.0%; nestjs-node@node24-docker 0.0% / 0.0%; hono@node24-docker 0.0% / 0.0%.

Requests that waited for a free client connection: bun-serve@bun-docker 100.00%; node-http@node24-docker 100.00%; nestjs-node@node24-docker 81.01%; hono@node24-docker 99.06%.

## Validity flags

- mixed-open-95pct / bun-serve@bun-docker: started vs completed throughput differ by 3.18%
- mixed-open-95pct / node-http@node24-docker: started vs completed throughput differ by 0.54%
- mixed-open-95pct / nestjs-node@node24-docker: started vs completed throughput differ by 1.98%
- mixed-open-95pct / hono@node24-docker: started vs completed throughput differ by 1.85%
