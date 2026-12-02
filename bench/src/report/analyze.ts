/**
 * Study analysis: comparative tables, validity classification and SVG charts from the per-environment
 * summaries (summary.json) and, where needed, the raw run records.
 *
 *   node bench/src/report/analyze.ts --study results/<id>
 *
 * Output: results/<id>/analysis/{analysis.json, tables.md, charts/*.svg}
 * All numbers are computed here; the narrative report only interprets them.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { LABEL as FULL_NAME, RT as RUNTIME_NAME, RUNTIME_LEGEND, rankedBars, signedPct, tickPercent, type RankedItem } from './lib.ts';

const { values } = parseArgs({ options: { study: { type: 'string' } } });
if (values.study === undefined) throw new Error('usage: analyze.ts --study results/<id>');
const study = resolve(values.study);
/** Native environment of this study: macOS (M4 Max study) or Linux (AMD study), from the recorded environment. */
const NATIVE_IS_LINUX = (() => {
  for (const dir of ['native', 'docker']) {
    try {
      const env = JSON.parse(readFileSync(join(study, dir, 'environment.json'), 'utf8')) as { host?: { os?: string } };
      if (env.host?.os !== undefined) return env.host.os.startsWith('Linux');
    } catch {
      // not present
    }
  }
  return false;
})();
const NATIVE_LABEL = NATIVE_IS_LINUX ? 'Native Linux' : 'Native macOS';
const outDir = join(study, 'analysis');
mkdirSync(join(outDir, 'charts'), { recursive: true });

/* ------------------------------------------------------------------ data */

interface Row {
  runKey: string;
  scenario: string;
  model: string;
  rate: number;
  target: string;
  runtime: string;
  env: string;
  repetitions: number;
  throughput: { median: number; min: number; max: number; cvPercent: number };
  withinRunCvPercent: number;
  latencyMs: { p50: number; p90: number; p95: number; p99: number; p999: number; max: number };
  p99CvPercent: number;
  errorRateMax: number;
  cpuPerRequestUs: number;
  cpuPerRequestCvPercent: number;
  serverCores: number;
  rssIdleMiB: number;
  rssPeakMiB: number;
  rssPostMiB: number;
  driftPercent: number;
  driftWorstPercent: number;
  startedVsCompletedPercent: number;
  unfinished: number;
  generatorLagP99Ms: number;
  generatorMaxElu: number;
  connectionWaitShare: number;
  endpoints: Record<string, { p50: number; p99: number; bytesPerResponse: number }>;
}
interface ColdStart {
  target: string;
  startupWallMsMedian: number;
  inProcessStartupMsMedian: number;
  idleRssMiBMedian: number;
}
interface Summary {
  rows: Row[];
  coldStarts: ColdStart[];
  staticMetrics: Record<string, any>[];
  equivalence: { target: string; passed: boolean; compared: number; mismatches: unknown[] }[];
  contracts: { target: string; passed: boolean; pass: number; tests: number }[];
}

const readSummary = (env: string): Summary | null => {
  const file = join(study, env, 'summary.json');
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Summary) : null;
};
const docker = readSummary('docker');
const native = readSummary('native');

const BACKENDS = [
  'node-http', 'bun-serve', 'uwebsockets', 'ultimate-express', 'express', 'fastify', 'hono', 'elysia', 'h3',
  'nestjs-express', 'nestjs-fastify', 'nestjs-node',
] as const;
const LABEL: Record<string, string> = {
  'node-http': 'node:http', 'bun-serve': 'Bun.serve', uwebsockets: 'uWebSockets.js', 'ultimate-express': 'ultimate-express',
  express: 'Express', fastify: 'Fastify', hono: 'Hono', elysia: 'Elysia', h3: 'h3',
  'nestjs-express': 'Nest + Express', 'nestjs-fastify': 'Nest + Fastify', 'nestjs-node': 'Nest + NodeAdapter',
};
const RUNTIME_LABEL: Record<string, string> = { node24: 'Node 24', node26: 'Node 26', bun: 'Bun' };
const backendOf = (target: string): string => target.split('@')[0] ?? target;
const runtimeOf = (target: string): string => (target.split('@')[1] ?? '').split('-')[0] ?? '';

function find(summary: Summary | null, runKey: string, backend: string, runtime: string): Row | undefined {
  return summary?.rows.find((row) => row.runKey === runKey && backendOf(row.target) === backend && row.runtime === runtime);
}

/* ------------------------------------------------------------------ validity */

type Validity = { valid: boolean; lowerBound: boolean; reasons: string[] };
function validity(row: Row): Validity {
  const reasons: string[] = [];
  let lowerBound = false;
  if (row.errorRateMax > 0.001) reasons.push(`errors ${(row.errorRateMax * 100).toFixed(2)}%`);
  if (row.unfinished > 0) reasons.push(`${row.unfinished} abandoned requests`);
  if (row.startedVsCompletedPercent > 0.5) reasons.push(`started≠completed ${row.startedVsCompletedPercent.toFixed(2)}%`);
  if (row.model === 'closed') {
    if (row.generatorMaxElu > 0.85) {
      lowerBound = true;
      reasons.push(`generator ELU ${row.generatorMaxElu.toFixed(2)} (result is a lower bound)`);
    }
    if (row.serverCores < 0.9) {
      lowerBound = true;
      reasons.push(`server ${row.serverCores.toFixed(2)} core — not server-bound`);
    }
  } else {
    if (row.throughput.median < row.rate * 0.99) reasons.push(`overloaded: ${Math.round(row.throughput.median)} of ${Math.round(row.rate)} req/s`);
    if (row.generatorLagP99Ms > 0.5) reasons.push(`dispatch lag p99 ${row.generatorLagP99Ms.toFixed(2)} ms`);
  }
  if (Math.abs(row.driftWorstPercent) > 5) reasons.push(`drift ${row.driftWorstPercent.toFixed(1)}%`);
  const invalid = reasons.some((reason) => !reason.includes('lower bound') && !reason.includes('not server-bound') && !reason.startsWith('drift'));
  return { valid: !invalid, lowerBound, reasons };
}

/* ------------------------------------------------------------------ formatting */

const fmtInt = (value: number | undefined): string => (value === undefined || !Number.isFinite(value) ? '—' : Math.round(value).toLocaleString('en-US'));
const fmt = (value: number | undefined, digits = 1): string =>
  value === undefined || !Number.isFinite(value) ? '—' : value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const pct = (value: number | undefined, digits = 0): string => (value === undefined || !Number.isFinite(value) ? '—' : `${value > 0 ? '+' : ''}${fmt(value, digits)} %`);
const mark = (row: Row | undefined): string => {
  if (row === undefined) return '';
  const v = validity(row);
  return !v.valid ? ' ✗' : v.lowerBound ? ' ≥' : Math.abs(row.driftWorstPercent) > 5 ? ' ~' : '';
};

const md: string[] = [];
const analysis: Record<string, unknown> = {};

function table(headers: string[], rows: string[][]): void {
  md.push(`| ${headers.join(' | ')} |`, `|${headers.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.join(' | ')} |`), '');
}

/* Charts are drawn by bench/src/report/lib.ts (one visual system for every generated chart). */

/* ------------------------------------------------------------------ analysis */

const DOCKER_RUNTIMES = ['node24', 'node26', 'bun'];
const NATIVE_RUNTIMES = ['node24', 'bun'];
const present = (summary: Summary | null, runtimes: string[]) =>
  BACKENDS.filter((backend) => runtimes.some((runtime) => summary?.rows.some((row) => backendOf(row.target) === backend && row.runtime === runtime)));

function throughputSection(summary: Summary | null, env: string, runtimes: string[]): void {
  if (summary === null) return;
  md.push(`### ${env === 'docker' ? 'Docker' : NATIVE_LABEL} — mixed, closed model, 64 connections: throughput`, '');
  md.push('Median across repetitions (req/s); CV between repetitions in parentheses. ≥ — lower bound (generator or server not saturated), ✗ — invalid, ~ — in-run drift > 5 %.', '');
  table(
    ['Implementation', ...runtimes.map((runtime) => RUNTIME_LABEL[runtime] ?? runtime)],
    present(summary, runtimes).map((backend) => [
      LABEL[backend] ?? backend,
      ...runtimes.map((runtime) => {
        const row = find(summary, 'mixed-closed-c64', backend, runtime);
        return row === undefined ? '—' : `${fmtInt(row.throughput.median)} (${fmt(row.throughput.cvPercent)} %)${mark(row)}`;
      }),
    ]),
  );
}

function overheadSection(summary: Summary | null, env: string, runtimes: string[]): Record<string, unknown> {
  if (summary === null) return {};
  const result: Record<string, unknown> = {};
  md.push(`### ${env === 'docker' ? 'Docker' : NATIVE_LABEL} — framework overhead relative to the baseline of the same runtime (mixed)`, '');
  md.push('Throughput relative to node:http on the same runtime (for Bun also relative to Bun.serve). ΔCPU — difference in server CPU µs per request at a fixed 5,000 req/s.', '');
  const rows: string[][] = [];
  for (const backend of present(summary, runtimes)) {
    const cells: string[] = [LABEL[backend] ?? backend];
    for (const runtime of runtimes) {
      const row = find(summary, 'mixed-closed-c64', backend, runtime);
      const base = find(summary, 'mixed-closed-c64', 'node-http', runtime);
      const cpu = find(summary, 'mixed-open-5k', backend, runtime);
      const cpuBase = find(summary, 'mixed-open-5k', 'node-http', runtime);
      if (row === undefined || base === undefined) {
        cells.push('—');
        continue;
      }
      const overhead = (1 - row.throughput.median / base.throughput.median) * 100;
      const deltaCpu = cpu !== undefined && cpuBase !== undefined ? cpu.cpuPerRequestUs - cpuBase.cpuPerRequestUs : Number.NaN;
      result[`${backend}@${runtime}`] = { overheadPercent: overhead, deltaCpuUs: deltaCpu };
      cells.push(`${pct(-overhead)} / ${Number.isFinite(deltaCpu) ? `${deltaCpu > 0 ? '+' : ''}${fmt(deltaCpu)} µs` : '—'}`);
    }
    rows.push(cells);
  }
  table(['Implementation', ...runtimes.map((runtime) => `${RUNTIME_LABEL[runtime]}: vs node:http / ΔCPU`)], rows);
  if (runtimes.includes('bun')) {
    const bunBase = find(summary, 'mixed-closed-c64', 'bun-serve', 'bun');
    if (bunBase !== undefined) {
      table(
        ['Implementation (Bun)', 'Throughput relative to Bun.serve'],
        present(summary, ['bun'])
          .map((backend) => [backend, find(summary, 'mixed-closed-c64', backend, 'bun')] as const)
          .filter((entry): entry is readonly [(typeof BACKENDS)[number], Row] => entry[1] !== undefined)
          .map(([backend, row]) => [LABEL[backend] ?? backend, pct((row.throughput.median / bunBase.throughput.median - 1) * 100)]),
      );
    }
  }
  return result;
}

function runtimeSection(summary: Summary | null): Record<string, unknown> {
  if (summary === null) return {};
  md.push('### Docker — runtime effect on identical code', '');
  md.push('Ratios of median throughput (mixed, closed model) and of CPU per request at 5,000 req/s to Node 24 for the same implementation.', '');
  const result: Record<string, unknown> = {};
  const rows: string[][] = [];
  for (const backend of present(summary, DOCKER_RUNTIMES)) {
    const base = find(summary, 'mixed-closed-c64', backend, 'node24');
    const baseCpu = find(summary, 'mixed-open-5k', backend, 'node24');
    if (base === undefined) continue;
    const ratio = (runtime: string) => {
      const row = find(summary, 'mixed-closed-c64', backend, runtime);
      return row === undefined ? Number.NaN : row.throughput.median / base.throughput.median;
    };
    const cpuRatio = (runtime: string) => {
      const row = find(summary, 'mixed-open-5k', backend, runtime);
      return row === undefined || baseCpu === undefined ? Number.NaN : row.cpuPerRequestUs / baseCpu.cpuPerRequestUs;
    };
    result[backend] = { node26: ratio('node26'), bun: ratio('bun'), cpuNode26: cpuRatio('node26'), cpuBun: cpuRatio('bun') };
    rows.push([
      LABEL[backend] ?? backend,
      Number.isFinite(ratio('node26')) ? `×${fmt(ratio('node26'), 2)}` : '—',
      Number.isFinite(ratio('bun')) ? `×${fmt(ratio('bun'), 2)}` : '—',
      Number.isFinite(cpuRatio('node26')) ? `×${fmt(cpuRatio('node26'), 2)}` : '—',
      Number.isFinite(cpuRatio('bun')) ? `×${fmt(cpuRatio('bun'), 2)}` : '—',
    ]);
  }
  table(['Implementation', 'req/s Node 26 / Node 24', 'req/s Bun / Node 24', 'CPU/request Node 26 / Node 24', 'CPU/request Bun / Node 24'], rows);
  return result;
}

function scenarioSection(summary: Summary | null): void {
  if (summary === null) return;
  const scenarios = ['health-closed-c64', 'auth-closed-c64', 'catalog-closed-c64', 'orders-read-closed-c64', 'orders-write-closed-c64'];
  const names: Record<string, string> = {
    'health-closed-c64': 'health', 'auth-closed-c64': 'auth-me', 'catalog-closed-c64': 'catalog',
    'orders-read-closed-c64': 'orders-read', 'orders-write-closed-c64': 'orders-write',
  };
  for (const runtime of DOCKER_RUNTIMES) {
    md.push(`### Docker ${RUNTIME_LABEL[runtime]} — endpoint classes (req/s, closed model, 1 repetition)`, '');
    table(
      ['Implementation', ...scenarios.map((key) => names[key] ?? key)],
      present(summary, [runtime]).map((backend) => [
        LABEL[backend] ?? backend,
        ...scenarios.map((key) => {
          const row = find(summary, key, backend, runtime);
          return row === undefined ? '—' : `${fmtInt(row.throughput.median)}${mark(row)}`;
        }),
      ]),
    );
  }
}

function latencySection(summary: Summary | null, env: string, runtimes: string[]): void {
  if (summary === null) return;
  for (const [key, title] of [
    ['mixed-open-5k', 'fixed 5,000 req/s (equal load)'],
    ['mixed-open-70pct', '70 % of the own maximum'],
  ] as const) {
    if (!summary.rows.some((row) => row.runKey === key)) continue;
    md.push(`### ${env === 'docker' ? 'Docker' : NATIVE_LABEL} — open model, ${title}`, '');
    md.push('Latency from the intended send time (coordinated-omission corrected), ms; CPU — server CPU µs per request; cores — mean server utilisation.', '');
    const rows: string[][] = [];
    for (const backend of present(summary, runtimes)) {
      for (const runtime of runtimes) {
        const row = find(summary, key, backend, runtime);
        if (row === undefined) continue;
        rows.push([
          `${LABEL[backend]} @ ${RUNTIME_LABEL[runtime]}`,
          key === 'mixed-open-70pct' ? fmtInt(row.rate) : '5 000',
          fmt(row.latencyMs.p50, 2), fmt(row.latencyMs.p90, 2), fmt(row.latencyMs.p99, 2), fmt(row.latencyMs.p999, 2),
          fmt(row.cpuPerRequestUs), fmt(row.serverCores, 2), `${fmt(row.p99CvPercent)} / ${fmt(row.cpuPerRequestCvPercent)}`,
          `${mark(row).trim() || 'ok'}`,
        ]);
      }
    }
    table(['Configuration', 'req/s', 'p50', 'p90', 'p99', 'p99.9', 'CPU µs/request', 'cores', 'CV p99 / CV CPU, %', 'validity'], rows);
  }
}

function memorySection(summary: Summary | null, env: string, runtimes: string[]): void {
  if (summary === null) return;
  md.push(`### ${env === 'docker' ? 'Docker' : NATIVE_LABEL} — memory and cold start`, '');
  md.push('Idle RSS — median of the cold starts; peak — maximum over all mixed repetitions (closed model); post — 3 s after the load. Cold start — from process/container start to the first 200 response, and to `listen` inside the process.', '');
  const rows: string[][] = [];
  for (const backend of present(summary, runtimes)) {
    for (const runtime of runtimes) {
      const row = find(summary, 'mixed-closed-c64', backend, runtime);
      const cold = summary.coldStarts.find((item) => item.target === `${backend}@${runtime}-${env}`);
      if (row === undefined && cold === undefined) continue;
      rows.push([
        `${LABEL[backend]} @ ${RUNTIME_LABEL[runtime]}`,
        fmt(cold?.idleRssMiBMedian), fmt(row?.rssPeakMiB, 0), fmt(row?.rssPostMiB, 0),
        fmtInt(cold?.startupWallMsMedian), fmtInt(cold?.inProcessStartupMsMedian),
      ]);
    }
  }
  table(['Configuration', 'Idle RSS, MiB', 'Peak RSS, MiB', 'Post-load RSS, MiB', 'Start to first 200, ms', 'In-process start, ms'], rows);
}

/** Error-path cost: per-endpoint p50 at 5 000 req/s (≈ service time) of error classes vs success classes. */
function errorPathSection(summary: Summary | null): Record<string, unknown> {
  if (summary === null) return {};
  md.push('### Docker — cost of error paths (mixed, 5,000 req/s, p50 per class)', '');
  md.push('At moderate load p50 ≈ service time. Successful: GET /products/:id, GET /orders/:id, GET /me. Errors: 400 (invalid order), 401, 403, 404 (product), 404 (foreign order).', '');
  const success = ['GET /products/:id', 'GET /orders/:id', 'GET /me'];
  const errors = ['POST /orders [400]', 'GET /orders [401]', 'GET /admin/stats [403]', 'GET /products/:id [404]', 'GET /orders/:id [404]'];
  const result: Record<string, unknown> = {};
  const rows: string[][] = [];
  for (const backend of present(summary, DOCKER_RUNTIMES)) {
    for (const runtime of DOCKER_RUNTIMES) {
      const row = find(summary, 'mixed-open-5k', backend, runtime);
      if (row === undefined) continue;
      const mean = (keys: string[]) => {
        const values = keys.map((key) => row.endpoints[key]?.p50).filter((value): value is number => value !== undefined);
        return values.reduce((sum, value) => sum + value, 0) / values.length;
      };
      const ok = mean(success);
      const bad = mean(errors);
      result[`${backend}@${runtime}`] = { successP50Ms: ok, errorP50Ms: bad, ratio: bad / ok };
      rows.push([`${LABEL[backend]} @ ${RUNTIME_LABEL[runtime]}`, fmt(ok * 1000, 0), fmt(bad * 1000, 0), `×${fmt(bad / ok, 2)}`, ...errors.map((key) => fmt((row.endpoints[key]?.p50 ?? Number.NaN) * 1000, 0))]);
    }
  }
  table(['Configuration', 'success p50, µs', 'errors p50, µs', 'errors / success', ...errors.map((key) => `${key} µs`)], rows);
  return result;
}

/** Warm-up convergence from the per-second series of the closed mixed repetitions (warm-up seconds included). */
function warmupSection(env: string, warmupSeconds: number): Record<string, unknown> {
  const runsDir = join(study, env, 'runs');
  if (!existsSync(runsDir)) return {};
  const result: Record<string, { lastWarmupVsWindow: number[]; firstVsLast: number[] }> = {};
  for (const target of readdirSync(runsDir)) {
    const dir = join(runsDir, target, 'mixed-closed-c64');
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).sort()) {
      const record = JSON.parse(readFileSync(join(dir, file), 'utf8')) as { loadgen: { perSecond: { phase: string; count: number }[] } };
      const series = record.loadgen.perSecond;
      const warm = series.filter((second) => second.phase === 'warmup').map((second) => second.count);
      const window = series.filter((second) => second.phase === 'measure').map((second) => second.count);
      const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
      const entry = (result[target] ??= { lastWarmupVsWindow: [], firstVsLast: [] });
      entry.lastWarmupVsWindow.push((mean(warm.slice(-5)) / mean(window) - 1) * 100);
      entry.firstVsLast.push((mean(window.slice(0, 5)) / mean(window.slice(-5)) - 1) * 100);
    }
  }
  const worst = Object.entries(result)
    .map(([target, entry]) => ({ target, warm: Math.max(...entry.lastWarmupVsWindow.map(Math.abs)), drift: Math.max(...entry.firstVsLast.map(Math.abs)) }))
    .sort((a, b) => b.warm - a.warm);
  md.push(`### ${env === 'docker' ? 'Docker' : NATIVE_LABEL} — warm-up convergence (${warmupSeconds} s) from per-second mixed series`, '');
  md.push(`Last 5 s of the warm-up vs. the mean of the measurement window, and first vs. last 5 s of the window (maximum |%| over repetitions). Configurations whose last warm-up seconds differ from the window by more than 3 %: ${worst.filter((item) => item.warm > 3).map((item) => `${item.target} (${fmt(item.warm)} %)`).join(', ') || 'none'}.`, '');
  table(
    ['Configuration', 'end of warm-up vs. window, max |%|', 'window start vs. end, max |%|'],
    worst.slice(0, 12).map((item) => [item.target, fmt(item.warm), fmt(item.drift)]),
  );
  return result;
}

function nestSection(summary: Summary | null): void {
  if (summary === null) return;
  md.push('### NestJS: effect of the HTTP adapter (identical application code)', '');
  const rows: string[][] = [];
  for (const runtime of DOCKER_RUNTIMES) {
    for (const [nest, plain] of [['nestjs-express', 'express'], ['nestjs-fastify', 'fastify'], ['nestjs-node', 'node-http']] as const) {
      const row = find(summary, 'mixed-closed-c64', nest, runtime);
      const base = find(summary, 'mixed-closed-c64', plain, runtime);
      const cpu = find(summary, 'mixed-open-5k', nest, runtime);
      const cpuBase = find(summary, 'mixed-open-5k', plain, runtime);
      if (row === undefined) continue;
      rows.push([
        `${LABEL[nest]} @ ${RUNTIME_LABEL[runtime]}`,
        `${fmtInt(row.throughput.median)}${mark(row)}`,
        base === undefined ? '—' : `${LABEL[plain]}: ${fmtInt(base.throughput.median)} (${pct((row.throughput.median / base.throughput.median - 1) * 100)})`,
        fmt(cpu?.cpuPerRequestUs),
        cpu !== undefined && cpuBase !== undefined ? `${cpu.cpuPerRequestUs - cpuBase.cpuPerRequestUs > 0 ? '+' : ''}${fmt(cpu.cpuPerRequestUs - cpuBase.cpuPerRequestUs)}` : '—',
        fmt(cpu?.latencyMs.p99, 2),
      ]);
    }
  }
  table(['Configuration', 'mixed req/s', 'same HTTP layer without Nest', 'CPU µs/request @5k', 'Δ CPU vs. layer without Nest, µs', 'p99 @5k, ms'], rows);
}

function dockerVsNative(): void {
  if (docker === null || native === null) return;
  md.push('### Docker and native on the same machine (indicative; environments are not compared directly)', '');
  md.push(NATIVE_IS_LINUX ? 'Native Linux and Docker run in the same Linux system on the same vCPUs: the ratio reflects the container environment (veth/bridge network path, memory limit, cgroup accounting, generator placement), not the framework.' : 'Native macOS is the secondary environment: in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine with neither the server nor the load generator CPU-bound (the observed limit of that setup, not a general limit of macOS); Docker is Linux in a VM with pinned vCPUs. The ratio shows the effect of the environment, not of the framework.', '');
  const rows: string[][] = [];
  for (const backend of present(native, NATIVE_RUNTIMES)) {
    for (const runtime of NATIVE_RUNTIMES) {
      const n = find(native, 'mixed-closed-c64', backend, runtime);
      const d = find(docker, 'mixed-closed-c64', backend, runtime);
      const n5 = find(native, 'mixed-open-5k', backend, runtime);
      const d5 = find(docker, 'mixed-open-5k', backend, runtime);
      if (n === undefined || d === undefined) continue;
      rows.push([
        `${LABEL[backend]} @ ${RUNTIME_LABEL[runtime]}`,
        fmtInt(d.throughput.median), fmtInt(n.throughput.median), `×${fmt(n.throughput.median / d.throughput.median, 2)}`,
        fmt(d5?.cpuPerRequestUs), fmt(n5?.cpuPerRequestUs), fmt(d5?.latencyMs.p99, 2), fmt(n5?.latencyMs.p99, 2),
      ]);
    }
  }
  table(['Configuration', 'Docker req/s', 'Native req/s', 'Native / Docker', 'CPU @5k Docker', 'CPU @5k native', 'p99 @5k Docker', 'p99 @5k native'], rows);
}

function staticSection(): void {
  const metrics = docker?.staticMetrics ?? [];
  if (metrics.length === 0) return;
  md.push('### Static metrics', '');
  table(
    ['Implementation', 'Framework LOC', 'direct dependencies', 'installed packages', 'prod node_modules, MiB', 'app layer in image, MiB', 'tsc build, ms'],
    BACKENDS.map((backend) => metrics.find((item) => item['backend'] === backend))
      .filter((item): item is Record<string, any> => item !== undefined)
      .map((item) => [
        LABEL[item['backend']] ?? item['backend'],
        `${item['loc'].framework.code}${item['loc'].nestjsSharedApp ? ` + ${item['loc'].nestjsSharedApp.code}` : ''}`,
        String(item['dependencies'].direct.length),
        String(item['dependencies'].installedPackages),
        fmt(item['dependencies'].productionInstallBytes / 2 ** 20),
        fmt(Math.max(...Object.values(item['dockerImages'] as Record<string, { appBytes: number }>).map((image) => image.appBytes)) / 2 ** 20),
        fmtInt(item['buildMs'].median),
      ]),
  );
}

function validitySection(): Record<string, unknown> {
  const result: { env: string; runKey: string; target: string; reasons: string[]; valid: boolean }[] = [];
  for (const [env, summary] of [['docker', docker], ['native', native]] as const) {
    for (const row of summary?.rows ?? []) {
      const v = validity(row);
      if (v.reasons.length > 0) result.push({ env, runKey: row.runKey, target: row.target, reasons: v.reasons, valid: v.valid });
    }
  }
  md.push('### Measurement validity', '');
  const counts = [docker, native].map((summary) => summary?.rows.length ?? 0);
  md.push(`Measurement groups (configuration × scenario): Docker ${counts[0]}, native ${counts[1]}. With remarks: ${result.length} (invalid: ${result.filter((item) => !item.valid).length}).`, '');
  if (result.length > 0) table(['Environment', 'Scenario', 'Configuration', 'Remarks'], result.map((item) => [item.env, item.runKey, item.target, item.reasons.join('; ')]));
  return { items: result };
}

function totals(): Record<string, unknown> {
  let runs = 0;
  let measured = 0;
  let warmup = 0;
  for (const env of ['docker', 'native']) {
    const runsDir = join(study, env, 'runs');
    if (!existsSync(runsDir)) continue;
    for (const target of readdirSync(runsDir)) {
      for (const key of readdirSync(join(runsDir, target))) {
        for (const file of readdirSync(join(runsDir, target, key))) {
          const record = JSON.parse(readFileSync(join(runsDir, target, key, file), 'utf8')) as { loadgen: { totals: { requests: number; warmupRequests: number } } };
          runs++;
          measured += record.loadgen.totals.requests;
          warmup += record.loadgen.totals.warmupRequests;
        }
      }
    }
  }
  return { runs, measuredRequests: measured, warmupRequests: warmup };
}

/* ------------------------------------------------------------------ charts */

function charts(): void {
  const write = (file: string, svg: string): void => writeFileSync(join(outDir, 'charts', file), `${svg}\n`);
  const source = (env: string): string => `Data: results/${basename(study)}/${env}/summary.json; chart generated by bench/src/report/analyze.ts.`;
  const markNote = 'Suffixes: ≥ lower bound (load generator or server not saturated), ~ in-run drift above 5 %, ✗ invalid run (see analysis/tables.md).';
  const items = (summary: Summary, runKey: string, runtimes: string[], pick: (row: Row) => number, withMarks: boolean, include: (backend: string) => boolean = () => true): RankedItem[] => {
    const out: RankedItem[] = [];
    for (const backend of BACKENDS) {
      if (!include(backend)) continue;
      for (const runtime of runtimes) {
        const row = find(summary, runKey, backend, runtime);
        if (row !== undefined) out.push({ label: FULL_NAME[backend] ?? backend, detail: RUNTIME_NAME[runtime] ?? runtime, key: runtime, value: pick(row), suffix: withMarks ? mark(row) : '' });
      }
    }
    return out;
  };
  const notes = (list: RankedItem[], env: string): string[] => [...(list.some((item) => (item.suffix ?? '') !== '') ? [markNote] : []), source(env)];
  const ranked = (file: string, env: string, list: RankedItem[], spec: Omit<Parameters<typeof rankedBars>[0], 'items' | 'legend' | 'notes'>): void =>
    write(file, rankedBars({ ...spec, items: list, legend: RUNTIME_LEGEND, notes: notes(list, env) }));

  if (docker !== null) {
    const summary = docker;
    ranked('docker-mixed-throughput.svg', 'docker', items(summary, 'mixed-closed-c64', DOCKER_RUNTIMES, (row) => row.throughput.median, true), {
      title: 'Throughput, mixed workload (Docker)',
      subtitle: 'Closed model, 64 connections; one server process with 2 vCPUs and 1 GiB; median of the repetitions. Higher is better: the fastest configuration is at the top.',
      axisLabel: 'requests per second', better: 'higher', format: fmtInt,
    });
    ranked('docker-cpu-per-request-5k.svg', 'docker', items(summary, 'mixed-open-5k', DOCKER_RUNTIMES, (row) => row.cpuPerRequestUs, true), {
      title: 'Server CPU per request at an equal load of 5,000 req/s (Docker)',
      subtitle: 'Mixed workload, open model; user + system CPU time of all server threads divided by the completed requests. Lower is better: the cheapest configuration is at the top.',
      axisLabel: 'CPU µs per request', better: 'lower', format: (value) => fmt(value, 1),
    });
    ranked('docker-p99-5k.svg', 'docker', items(summary, 'mixed-open-5k', DOCKER_RUNTIMES, (row) => row.latencyMs.p99, true), {
      title: 'p99 latency at an equal load of 5,000 req/s (Docker)',
      subtitle: 'Mixed workload, open model; latency measured from the intended send time (coordinated omission corrected). Lower is better.',
      axisLabel: 'p99 latency, ms', better: 'lower', format: (value) => fmt(value, 2),
    });
    ranked('docker-p99-70pct.svg', 'docker', items(summary, 'mixed-open-70pct', DOCKER_RUNTIMES, (row) => row.latencyMs.p99, true), {
      title: 'p99 latency at 70 % of each configuration\'s own maximum (Docker)',
      subtitle: 'Mixed workload, open model; the offered rate differs between configurations (70 % of each one\'s closed-model maximum). Tail latency this close to saturation is noisy: compare only large differences. Lower is better.',
      axisLabel: 'p99 latency, ms', better: 'lower', format: (value) => fmt(value, 2),
    });
    ranked('docker-rss-peak.svg', 'docker', items(summary, 'mixed-closed-c64', DOCKER_RUNTIMES, (row) => row.rssPeakMiB, false), {
      title: 'Peak RSS under the mixed workload (Docker)',
      subtitle: 'Maximum resident set size over the mixed repetitions (closed model); container memory limit 1 GiB. Lower is better.',
      axisLabel: 'MiB', better: 'lower', format: (value) => fmt(value, 0),
    });
    const cold: RankedItem[] = [];
    for (const backend of BACKENDS) for (const runtime of DOCKER_RUNTIMES) {
      const item = summary.coldStarts.find((entry) => entry.target === `${backend}@${runtime}-docker`);
      if (item !== undefined) cold.push({ label: FULL_NAME[backend] ?? backend, detail: RUNTIME_NAME[runtime] ?? runtime, key: runtime, value: item.startupWallMsMedian });
    }
    ranked('docker-cold-start.svg', 'docker', cold, {
      title: 'Cold start in Docker: docker start → first 200 response',
      subtitle: 'Median of 5 starts per configuration, including the start of the container. Lower is better.',
      axisLabel: 'ms', better: 'lower', format: fmtInt,
    });
    const overhead = items(summary, 'mixed-closed-c64', DOCKER_RUNTIMES, (row) => {
      const base = find(summary, 'mixed-closed-c64', 'node-http', row.runtime);
      return base === undefined ? Number.NaN : (row.throughput.median / base.throughput.median - 1) * 100;
    }, false, (backend) => backend !== 'node-http');
    ranked('docker-overhead-vs-node-http.svg', 'docker', overhead, {
      title: 'Throughput relative to node:http on the same runtime (Docker)',
      subtitle: 'Mixed workload, closed model; 0 % = the minimal hand-written node:http implementation on the same runtime, negative values are the cost of the framework. Higher is better.',
      axisLabel: 'throughput change vs. node:http, %', better: 'higher', baseline: 0, baselineLabel: 'node:http = 0 %', format: (value) => signedPct(value), tickFormat: tickPercent,
    });
  }
  if (native !== null) {
    ranked('native-mixed-throughput.svg', 'native', items(native, 'mixed-closed-c64', NATIVE_RUNTIMES, (row) => row.throughput.median, true), {
      title: `Throughput, mixed workload (${NATIVE_LABEL})`,
      subtitle: NATIVE_IS_LINUX
        ? 'Native Linux processes pinned to the same vCPUs as the Docker runs; closed model, 64 connections, median of the repetitions. Higher is better.'
        : 'Secondary environment: native macOS processes without CPU pinning. In the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine, so differences between implementations are compressed. Closed model, 64 connections, median of 3 repetitions. Higher is better.',
      axisLabel: 'requests per second', better: 'higher', format: fmtInt,
    });
  }
}

/* ------------------------------------------------------------------ main */

md.push('# Study tables (generated)', '', `Source: ${values.study}. All values are computed from summary.json and the raw run records by bench/src/report/analyze.ts.`, '');
analysis['totals'] = totals();
md.push(`Main-series runs: ${(analysis['totals'] as { runs: number }).runs}; requests in measurement windows: ${fmtInt((analysis['totals'] as { measuredRequests: number }).measuredRequests)}; in warm-ups: ${fmtInt((analysis['totals'] as { warmupRequests: number }).warmupRequests)}.`, '');
analysis['validity'] = validitySection();
md.push('## Docker (primary environment)', '');
throughputSection(docker, 'docker', DOCKER_RUNTIMES);
analysis['overheadDocker'] = overheadSection(docker, 'docker', DOCKER_RUNTIMES);
analysis['runtimeRatios'] = runtimeSection(docker);
nestSection(docker);
scenarioSection(docker);
latencySection(docker, 'docker', DOCKER_RUNTIMES);
analysis['errorPath'] = errorPathSection(docker);
memorySection(docker, 'docker', DOCKER_RUNTIMES);
analysis['warmupDocker'] = warmupSection('docker', 30);
md.push(NATIVE_IS_LINUX ? '## Native Linux' : '## Native macOS (secondary environment)', '');
throughputSection(native, 'native', NATIVE_RUNTIMES);
analysis['overheadNative'] = overheadSection(native, 'native', NATIVE_RUNTIMES);
latencySection(native, 'native', NATIVE_RUNTIMES);
memorySection(native, 'native', NATIVE_RUNTIMES);
analysis['warmupNative'] = warmupSection('native', 20);
dockerVsNative();
staticSection();
charts();

writeFileSync(join(outDir, 'tables.md'), `${md.join('\n').trimEnd()}\n`);
writeFileSync(join(outDir, 'analysis.json'), `${JSON.stringify(analysis, null, 1)}\n`);
process.stdout.write(`analysis written to ${relative(process.cwd(), join(outDir, 'tables.md'))}\n`);
