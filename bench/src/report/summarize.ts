/**
 * Aggregates raw run records into summary.json (machine-readable, chart-ready) and summary.md.
 *
 *   node bench/src/report/summarize.ts results/<run-id>
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

interface LatencyMs {
  p50: number;
  p90: number;
  p95: number;
  p99: number;
  p999: number;
  max: number;
  mean: number;
}

interface RunRecord {
  target: { id: string; backend: string; runtime: string; env: string; framework: string; runtimeVersion: string };
  run: { key: string; scenario: string; model: string; connections: number; warmup: number; duration: number; repetition: number; resolvedRate: number | null };
  /** Linux only (absent in macOS records). */
  hostCpu?: Record<string, { busyPercent: number; stealPercent: number; iowaitPercent: number } | null> | null;
  server: {
    idle: { rssBytes: number };
    post: { rssBytes: number };
    peakRssBytes: number;
    kernelPeakRssBytes: number | null;
    cpu: { perRequestUs: number; utilizationCores: number };
  };
  loadgen: {
    totals: { throughput: number; completedThroughput?: number; errorRate: number; requests: number; bytesPerResponse: number; maxBacklog: number; unfinished: number };
    latencyMs: LatencyMs;
    perSecond: { second: number; phase: string; count: number; p99Ms: number }[];
    serviceTimeMs: LatencyMs;
    connectionWait?: { share: number; waitMs: LatencyMs };
    scheduleLagMs?: LatencyMs;
    generator: { maxEventLoopUtilization: number; cpuCores: number };
    endpoints: { endpoint: string; throughput: number; bytesPerResponse: number; latencyMs: LatencyMs }[];
  };
}

const MiB = 2 ** 20;

function drift(record: RunRecord): number {
  const counts = record.loadgen.perSecond.filter((second) => second.phase === 'measure').map((second) => second.count);
  if (counts.length < 10) return Number.NaN;
  return (mean(counts.slice(0, 5)) / mean(counts.slice(-5)) - 1) * 100;
}

function walk(dir: string, predicate: (name: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path, predicate) : predicate(entry.name) ? [path] : [];
  });
}

function median(values: readonly number[]): number {
  if (values.length === 0) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? (sorted[middle] as number) : ((sorted[middle - 1] as number) + (sorted[middle] as number)) / 2;
}

function mean(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Coefficient of variation in percent (sample standard deviation). */
function cv(values: readonly number[]): number {
  if (values.length < 2) return Number.NaN;
  const average = mean(values);
  const variance = values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length - 1);
  return (Math.sqrt(variance) / average) * 100;
}

/**
 * First second after which every 5-second rolling mean of throughput stays within ±tolerance
 * of the mean of the final 30 seconds. Used to validate warm-up length.
 */
export function settleSecond(counts: readonly number[], tolerance = 0.03): number | null {
  if (counts.length < 40) return null;
  const reference = mean(counts.slice(-30));
  const window = 5;
  let settled: number | null = null;
  for (let start = 0; start + window <= counts.length; start++) {
    const rolling = mean(counts.slice(start, start + window));
    const inside = Math.abs(rolling - reference) / reference <= tolerance;
    if (!inside) settled = null;
    else settled ??= start;
  }
  return settled;
}

const fmt = (value: number, digits = 0): string => (Number.isFinite(value) ? value.toFixed(digits) : '—');
const thousands = (value: number): string => (Number.isFinite(value) ? Math.round(value).toLocaleString('en-US') : '—');

/** Max of the values, ignoring -1 placeholders (field absent); null when no value was recorded. */
function maxOrNull(values: number[]): number | null {
  const present = values.filter((value) => value >= 0);
  return present.length === 0 ? null : Math.max(...present);
}

export function buildSummary(outDir: string): void {
  const records = walk(join(outDir, 'runs'), (name) => name.endsWith('.json')).map(
    (path) => JSON.parse(readFileSync(path, 'utf8')) as RunRecord,
  );
  const groups = new Map<string, RunRecord[]>();
  for (const record of records) {
    const key = `${record.run.key}|${record.target.id}`;
    groups.set(key, [...(groups.get(key) ?? []), record]);
  }

  const rows = [...groups.values()].map((reps) => {
    const first = reps[0] as RunRecord;
    const throughputs = reps.map((rep) => rep.loadgen.totals.throughput);
    const perSecondCv = reps.map((rep) =>
      cv(rep.loadgen.perSecond.filter((second) => second.phase === 'measure').map((second) => second.count)),
    );
    const lat = (pick: (latency: LatencyMs) => number) => median(reps.map((rep) => pick(rep.loadgen.latencyMs)));
    return {
      runKey: first.run.key,
      scenario: first.run.scenario,
      model: first.run.model,
      connections: first.run.connections,
      rate: median(reps.map((rep) => rep.run.resolvedRate ?? Number.NaN)),
      target: first.target.id,
      framework: first.target.framework,
      runtime: first.target.runtime,
      env: first.target.env,
      repetitions: reps.length,
      throughput: { median: median(throughputs), min: Math.min(...throughputs), max: Math.max(...throughputs), cvPercent: cv(throughputs) },
      withinRunCvPercent: median(perSecondCv),
      latencyMs: { p50: lat((l) => l.p50), p90: lat((l) => l.p90), p95: lat((l) => l.p95), p99: lat((l) => l.p99), p999: lat((l) => l.p999), max: Math.max(...reps.map((rep) => rep.loadgen.latencyMs.max)) },
      p99CvPercent: cv(reps.map((rep) => rep.loadgen.latencyMs.p99)),
      errorRateMax: Math.max(...reps.map((rep) => rep.loadgen.totals.errorRate)),
      cpuPerRequestUs: median(reps.map((rep) => rep.server.cpu.perRequestUs)),
      cpuPerRequestCvPercent: cv(reps.map((rep) => rep.server.cpu.perRequestUs)),
      serverCores: median(reps.map((rep) => rep.server.cpu.utilizationCores)),
      /** Linux only: worst steal share of the server / generator vCPUs and busy share of the remaining vCPUs. */
      hostStealMaxPercent: maxOrNull(reps.map((rep) => Math.max(rep.hostCpu?.server?.stealPercent ?? -1, rep.hostCpu?.loadgen?.stealPercent ?? -1))),
      hostOtherBusyMaxPercent: maxOrNull(reps.map((rep) => rep.hostCpu?.other?.busyPercent ?? -1)),
      rssIdleMiB: median(reps.map((rep) => rep.server.idle.rssBytes)) / MiB,
      rssPeakMiB: Math.max(...reps.map((rep) => Math.max(rep.server.peakRssBytes, rep.server.kernelPeakRssBytes ?? 0))) / MiB,
      rssPostMiB: median(reps.map((rep) => rep.server.post.rssBytes)) / MiB,
      bytesPerResponse: median(reps.map((rep) => rep.loadgen.totals.bytesPerResponse)),
      serviceP50Ms: median(reps.map((rep) => rep.loadgen.serviceTimeMs.p50)),
      generatorLagP99Ms: Math.max(...reps.map((rep) => rep.loadgen.scheduleLagMs?.p99 ?? Number.NaN)),
      generatorMaxElu: Math.max(...reps.map((rep) => rep.loadgen.generator.maxEventLoopUtilization)),
      generatorMaxCores: Math.max(...reps.map((rep) => rep.loadgen.generator.cpuCores)),
      maxBacklog: Math.max(...reps.map((rep) => rep.loadgen.totals.maxBacklog)),
      /** Stationarity: throughput of the first 5 s vs the last 5 s of the measured window, % (median and worst rep). */
      driftPercent: median(reps.map(drift)),
      driftWorstPercent: reps.map(drift).reduce((worst, value) => (Math.abs(value) > Math.abs(worst) ? value : worst), 0),
      connectionWaitShare: median(reps.map((rep) => rep.loadgen.connectionWait?.share ?? Number.NaN)),
      /** Started-in-window vs completed-in-window throughput, worst rep, % (accounting sanity check). */
      startedVsCompletedPercent: Math.max(
        ...reps.map((rep) =>
          rep.loadgen.totals.completedThroughput === undefined
            ? 0
            : Math.abs(rep.loadgen.totals.throughput / rep.loadgen.totals.completedThroughput - 1) * 100,
        ),
      ),
      unfinished: Math.max(...reps.map((rep) => rep.loadgen.totals.unfinished)),
      /** Warm-up runs (warmup = 0): 5-second throughput windows relative to the mean of the last 30 s, %. */
      warmupSeries:
        first.run.warmup === 0
          ? reps.map((rep) => {
              const counts = rep.loadgen.perSecond.map((second) => second.count);
              const reference = mean(counts.slice(-30));
              const windows: number[] = [];
              for (let start = 0; start + 5 <= counts.length; start += 5) windows.push((mean(counts.slice(start, start + 5)) / reference - 1) * 100);
              return { windows, settleSecond: settleSecond(counts, 0.03) };
            })
          : undefined,
      endpoints: Object.fromEntries(
        first.loadgen.endpoints.map((endpoint) => [
          endpoint.endpoint,
          {
            p50: median(reps.map((rep) => rep.loadgen.endpoints.find((e) => e.endpoint === endpoint.endpoint)?.latencyMs.p50 ?? Number.NaN)),
            p99: median(reps.map((rep) => rep.loadgen.endpoints.find((e) => e.endpoint === endpoint.endpoint)?.latencyMs.p99 ?? Number.NaN)),
            bytesPerResponse: endpoint.bytesPerResponse,
          },
        ]),
      ),
    };
  });
  rows.sort((a, b) => a.runKey.localeCompare(b.runKey) || b.throughput.median - a.throughput.median);

  const readDir = (name: string) =>
    walk(join(outDir, name), (file) => file.endsWith('.json')).map((path) => JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>);
  const coldStarts = readDir('coldstart').map((entry) => {
    const samples = entry['samples'] as { startupWallMs: number; inProcessStartupMs: number | null; idleRssBytes: number }[];
    return {
      target: entry['target'] as string,
      n: samples.length,
      startupWallMsMedian: median(samples.map((s) => s.startupWallMs)),
      startupWallMsMax: Math.max(...samples.map((s) => s.startupWallMs)),
      inProcessStartupMsMedian: median(samples.map((s) => s.inProcessStartupMs ?? Number.NaN)),
      idleRssMiBMedian: median(samples.map((s) => s.idleRssBytes)) / MiB,
    };
  });
  const contracts = readDir('contract');
  const staticMetrics = readDir('static');
  const calibration = readDir('calibration').length;

  writeFileSync(join(outDir, 'summary.json'), `${JSON.stringify({ generatedAt: new Date().toISOString(), rows, coldStarts, contracts, equivalence: readDir('equivalence'), staticMetrics }, null, 1)}\n`);

  const md: string[] = [`# Results: ${outDir.split('/').pop()}`, '', `Generated ${new Date().toISOString()}. Medians across repetitions unless noted.`, ''];
  md.push('## Functional contract', '', '| Target | Result | Tests | Duration |', '|---|---|---|---|');
  for (const contract of contracts) {
    md.push(`| ${contract['target']} | ${contract['passed'] ? 'PASS' : '**FAIL**'} | ${contract['pass']}/${contract['tests']} | ${fmt(contract['durationMs'] as number)} ms |`);
  }
  md.push('', '## Cold start and idle memory', '', '| Target | n | Spawn→first 200 (median / max) | In-process startup | Idle RSS |', '|---|---|---|---|---|');
  for (const cold of coldStarts) {
    md.push(`| ${cold.target} | ${cold.n} | ${fmt(cold.startupWallMsMedian)} / ${fmt(cold.startupWallMsMax)} ms | ${fmt(cold.inProcessStartupMsMedian)} ms | ${fmt(cold.idleRssMiBMedian, 1)} MiB |`);
  }

  for (const runKey of [...new Set(rows.map((row) => row.runKey))]) {
    const group = rows.filter((row) => row.runKey === runKey);
    const head = group[0];
    if (head === undefined) continue;
    const open = head.model === 'open';
    const model = open ? 'open model (constant arrival rate, coordinated-omission corrected)' : `closed model, ${head.connections} connections`;
    md.push('', `## ${runKey} — scenario \`${head.scenario}\`, ${model}`, '');
    md.push(
      `| Target | n | ${open ? 'Offered / achieved req/s' : 'req/s (median)'} | ${open ? 'CV p99 / CV CPU (runs)' : 'CV between runs'} | CV within run | p50 ms | p95 ms | p99 ms | p99.9 ms | CPU µs/req | Server cores | RSS idle → peak → post MiB | Errors | ${open ? 'Gen lag p99' : 'Gen ELU'} |`,
      '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
    );
    for (const row of group) {
      const rate = open ? `${thousands(row.rate)} / ${thousands(row.throughput.median)}` : thousands(row.throughput.median);
      const generator = open ? `${fmt(row.generatorLagP99Ms * 1_000)} µs` : fmt(row.generatorMaxElu, 2);
      md.push(
        `| ${row.target} | ${row.repetitions} | ${rate} | ${open ? `${fmt(row.p99CvPercent, 1)}% / ${fmt(row.cpuPerRequestCvPercent, 1)}%` : `${fmt(row.throughput.cvPercent, 1)}%`} | ${fmt(row.withinRunCvPercent, 1)}% | ${fmt(row.latencyMs.p50, 2)} | ${fmt(row.latencyMs.p95, 2)} | ${fmt(row.latencyMs.p99, 2)} | ${fmt(row.latencyMs.p999, 2)} | ${fmt(row.cpuPerRequestUs, 1)} | ${fmt(row.serverCores, 2)} | ${fmt(row.rssIdleMiB)} → ${fmt(row.rssPeakMiB)} → ${fmt(row.rssPostMiB)} | ${fmt(row.errorRateMax * 100, 2)}% | ${generator} |`,
      );
    }
    md.push('', `In-run drift (first 5 s vs last 5 s of the window, median / worst rep): ${group.map((row) => `${row.target} ${fmt(row.driftPercent, 1)}% / ${fmt(row.driftWorstPercent, 1)}%`).join('; ')}.`);
    if (open) {
      md.push('', `Requests that waited for a free client connection: ${group.map((row) => `${row.target} ${Number.isFinite(row.connectionWaitShare) ? `${fmt(row.connectionWaitShare * 100, 2)}%` : 'n/a'}`).join('; ')}.`);
    }
    for (const row of group) {
      for (const [index, series] of (row.warmupSeries ?? []).entries()) {
        md.push('', `Warm-up ${row.target} rep ${index + 1} — 5-s windows vs final 30-s mean (%): ${series.windows.map((value) => fmt(value, 1)).join(' ')}; settles (±3%) at ${series.settleSecond ?? '—'} s.`);
      }
    }
  }
  const flags: string[] = [];
  for (const row of rows) {
    const where = `${row.runKey} / ${row.target}`;
    if (row.errorRateMax > 0.001) flags.push(`${where}: error rate ${fmt(row.errorRateMax * 100, 2)}%`);
    if (row.model === 'closed' && row.serverCores < 0.9) flags.push(`${where}: server used only ${fmt(row.serverCores, 2)} cores — not server-bound (generator, network or lock contention?)`);
    if (row.model === 'closed' && row.generatorMaxElu > 0.85) flags.push(`${where}: load generator event loop at ${fmt(row.generatorMaxElu, 2)} — generator may be the bottleneck`);
    if (row.model === 'open' && row.generatorLagP99Ms > 0.5) flags.push(`${where}: generator dispatch lag p99 ${fmt(row.generatorLagP99Ms, 2)} ms`);
    if (row.model === 'open' && row.throughput.median < row.rate * 0.99) flags.push(`${where}: achieved ${thousands(row.throughput.median)} of ${thousands(row.rate)} req/s offered — overloaded`);
    if (Math.abs(row.driftWorstPercent) > 5 && row.warmupSeries === undefined) flags.push(`${where}: in-run drift ${fmt(row.driftWorstPercent, 1)}% — warm-up may be insufficient`);
    if (row.startedVsCompletedPercent > 0.5) flags.push(`${where}: started vs completed throughput differ by ${fmt(row.startedVsCompletedPercent, 2)}%`);
    if (row.unfinished > 0) flags.push(`${where}: ${row.unfinished} requests abandoned (overload)`);
    // Runs above 3 % steal are never recorded (re-measured by the harness); 1–3 % is kept but reported.
    if ((row.hostStealMaxPercent ?? 0) > 1) flags.push(`${where}: CPU steal up to ${fmt(row.hostStealMaxPercent ?? 0, 1)}% on benchmark vCPUs — mild hypervisor interference (below the 3 % invalidity limit)`);
    if ((row.hostOtherBusyMaxPercent ?? 0) > 25) flags.push(`${where}: non-benchmark vCPUs ${fmt(row.hostOtherBusyMaxPercent ?? 0, 0)}% busy — background activity in the guest`);
  }
  md.push('', '## Validity flags', '', ...(flags.length === 0 ? ['None.'] : flags.map((flag) => `- ${flag}`)));

  const equivalence = readDir('equivalence');
  if (equivalence.length > 0) {
    md.push('', '## Response equivalence (golden transcript)', '', '| Target | Result | Identical responses | Serialisation-only byte differences |', '|---|---|---|---|');
    for (const item of equivalence as any[]) {
      md.push(`| ${item.target} | ${item.passed ? 'PASS' : '**FAIL**'} | ${item.compared - (item.mismatches?.length ?? 0)}/${item.compared} | ${item.byteDifferences} |`);
    }
  }

  if (staticMetrics.length > 0) {
    md.push(
      '',
      '## Static metrics',
      '',
      '| Backend | Framework LOC (files) | Direct deps | Framework transitive | Installed packages | Prod install | Image app layer (node24 / node26 / bun) | Build |',
      '|---|---|---|---|---|---|---|---|',
    );
    for (const item of staticMetrics as any[]) {
      const image = (runtime: string) => (item.dockerImages?.[runtime] ? `${fmt(item.dockerImages[runtime].appBytes / MiB, 1)} MiB` : '—');
      const nest = item.loc.nestjsSharedApp ? ` + ${item.loc.nestjsSharedApp.code} shared Nest app` : '';
      md.push(
        `| ${item.backend} | ${item.loc.framework.code} (${item.loc.framework.files})${nest} | ${item.dependencies.direct.join(', ') || '—'} | ${item.dependencies.frameworkTransitive} | ${item.dependencies.installedPackages} | ${fmt(item.dependencies.productionInstallBytes / MiB, 1)} MiB | ${image('node24')} / ${image('node26')} / ${image('bun')} | ${fmt(item.buildMs.median)} ms |`,
      );
    }
    const shared = (staticMetrics[0] as any)?.loc?.shared;
    if (shared) md.push('', `Shared domain package (identical for all): ${shared.code} LOC in ${shared.files} files.`);
  }
  const auxiliary = (name: string, title: string) => {
    const files = walk(join(outDir, name), (file) => file.endsWith('.json'));
    if (files.length === 0) return;
    md.push('', `## ${title}`, '', '| Run | Tool | req/s | p50 ms | p99 ms | Generator |', '|---|---|---|---|---|---|');
    for (const path of files.sort()) {
      const data = JSON.parse(readFileSync(path, 'utf8')) as any;
      const label = path.split('/').pop()?.replace('.json', '') ?? path;
      if (data.schema === 'nbb.loadgen.v1') {
        md.push(`| ${label} | nbb-loadgen | ${thousands(data.totals.throughput)} | ${fmt(data.latencyMs.p50, 2)} | ${fmt(data.latencyMs.p99, 2)} | ELU ${fmt(data.generator.maxEventLoopUtilization, 2)}, ${fmt(data.generator.cpuCores, 2)} cores |`);
      } else if (data.requests !== undefined) {
        md.push(`| ${label} | autocannon ${'9.0.0'} | ${thousands(data.requests.average)} | ${fmt(data.latency.p50, 2)} | ${fmt(data.latency.p99, 2)} | — |`);
      }
    }
  };
  auxiliary('calibration', 'Load generator calibration (trivial Bun.serve target)');
  auxiliary('crosscheck', 'Cross-check: nbb-loadgen vs autocannon (Express on Node 24, single URL, 64 connections)');
  void calibration;
  writeFileSync(join(outDir, 'summary.md'), `${md.join('\n')}\n`);
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  if (dir === undefined) throw new Error('usage: summarize.ts <results-dir>');
  buildSummary(resolve(dir));
  process.stdout.write(`written ${join(dir, 'summary.md')}\n`);
}
