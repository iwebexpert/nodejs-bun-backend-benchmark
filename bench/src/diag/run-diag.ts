/**
 * Diagnostic experiments — deliberately separate from the comparative measurements.
 *
 *   node bench/src/diag/run-diag.ts --config bench/plans/amd/diagnostics.json --study results/<id> [--only id1,id2]
 *
 * Profilers and GC tracing change what they observe, so their numbers never enter the main tables. Each
 * experiment starts a fresh server with extra runtime flags, drives it with the project's load generator at a
 * fixed (open-model) rate, stops it gracefully (SIGTERM → the runtime writes its profile) and summarises:
 *   - cpu-prof : self time by package/category and the hottest functions (Node.js and Bun `--cpu-prof`)
 *   - trace-gc : V8 GC pauses (count, total, p99, max, > 5 ms) and heap sizes from `--trace-gc`
 *   - heap-config: V8/JSC heap limits inside the 1 GiB container and natively (no load)
 * Output: <study>/diag/<experiment>/{result.json, server.log, loadgen.json, *.cpuprofile} and <study>/diag/summary.md.
 * Completed experiments are skipped on restart (resume); SIGINT/SIGTERM remove the diagnostic containers/processes.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { chmodSync, createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { BACKENDS, DOCKER_NETWORK, LOADGEN_IMAGE, ROOT, RUNTIMES, serverImage, type RuntimeId } from '../harness/config.ts';
import { run, tryRun } from '../harness/proc.ts';

const { values } = parseArgs({
  options: { config: { type: 'string' }, study: { type: 'string' }, only: { type: 'string' } },
});
if (values.config === undefined || values.study === undefined) throw new Error('--config and --study are required');

interface LoadExperiment {
  id: string;
  kind: 'cpu-prof' | 'trace-gc';
  target: string;
  scenario: string;
  /** Absolute rate (req/s) … */
  rate?: number;
  /** … or a fraction of the target's closed `mixed` median from the main series (<study>/<env>/runs). */
  rateFraction?: number;
  warmup: number;
  duration: number;
  question: string;
}
interface HeapExperiment {
  id: string;
  kind: 'heap-config';
  question: string;
}
type Experiment = LoadExperiment | HeapExperiment;
interface Config {
  name: string;
  cpus: { server: string; loadgen: string };
  memory: string;
  loadgen: { workers: number; connections: number };
  experiments: Experiment[];
}

const config = JSON.parse(readFileSync(join(ROOT, values.config), 'utf8')) as Config;
const studyDir = join(ROOT, values.study);
const outRoot = join(studyDir, 'diag');
mkdirSync(outRoot, { recursive: true });
const SERVER = 'nbb-diag-server';
const LOADGEN = 'nbb-diag-loadgen';
const NATIVE_PORT = 39_095;
const DOCKER_PORT = 39_087;
let nativeChild: ChildProcess | null = null;

const log = (message: string): void => {
  process.stdout.write(`[${new Date().toISOString()}] ${message}\n`);
};
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

async function cleanup(): Promise<void> {
  nativeChild?.kill('SIGKILL');
  nativeChild = null;
  await tryRun('docker', ['rm', '-f', SERVER, LOADGEN]);
}
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    log(`received ${signal}: removing diagnostic containers/processes`);
    void cleanup().finally(() => process.exit(130));
  });
}

function parseTarget(id: string): { backend: string; runtime: RuntimeId; env: 'native' | 'docker' } {
  const match = /^([a-z0-9-]+)@(node24|node26|bun)-(native|docker)$/.exec(id);
  if (match === null) throw new Error(`bad target ${id}`);
  return { backend: match[1] as string, runtime: match[2] as RuntimeId, env: match[3] as 'native' | 'docker' };
}

function closedMedian(target: string): number {
  const { env } = parseTarget(target);
  const dir = join(studyDir, env, 'runs', target, 'mixed-closed-c64');
  const values = existsSync(dir)
    ? readdirSync(dir)
        .filter((file) => /^rep-\d+\.json$/.test(file))
        .map((file) => (JSON.parse(readFileSync(join(dir, file), 'utf8')) as { loadgen: { totals: { throughput: number } } }).loadgen.totals.throughput)
        .sort((a, b) => a - b)
    : [];
  if (values.length === 0) throw new Error(`no main-series baseline for ${target} in ${relative(ROOT, dir)}`);
  return values[Math.floor(values.length / 2)] as number;
}

async function waitHealthy(url: string): Promise<void> {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(`${url}/health`)).ok) return;
    } catch {
      // not up yet
    }
    await sleep(100);
  }
  throw new Error(`${url} did not become healthy`);
}

/* ------------------------------------------------------------------ load experiments */

async function loadExperiment(experiment: LoadExperiment, dir: string): Promise<Record<string, unknown>> {
  const target = parseTarget(experiment.target);
  const backend = BACKENDS[target.backend];
  if (backend === undefined) throw new Error(`unknown backend ${target.backend}`);
  const binary = target.runtime === 'bun' ? 'bun' : 'node';
  const rate = Math.round(experiment.rate ?? closedMedian(experiment.target) * (experiment.rateFraction ?? 0));
  if (!(rate > 0)) throw new Error(`${experiment.id}: no rate`);
  const profileDir = target.env === 'docker' ? '/diag' : dir;
  const flags =
    experiment.kind === 'trace-gc'
      ? ['--trace-gc']
      : binary === 'bun'
        ? ['--cpu-prof', `--cpu-prof-name=${profileDir}/server.cpuprofile`]
        : ['--cpu-prof', `--cpu-prof-dir=${profileDir}`];
  if (experiment.kind === 'trace-gc' && binary === 'bun') throw new Error('--trace-gc is V8-only');
  const serverLog = join(dir, 'server.log');
  let url: string;
  let loadgenTarget: string;

  if (target.env === 'native') {
    const command = RUNTIMES[target.runtime].nativeCommand;
    if (command === null) throw new Error(`${experiment.target} cannot run natively`);
    const output = createWriteStream(serverLog);
    nativeChild = spawn('taskset', ['-c', config.cpus.server, command, ...flags, backend.entry], {
      cwd: join(ROOT, backend.dir),
      env: { PATH: process.env['PATH'] ?? '', PORT: String(NATIVE_PORT), HOST: '127.0.0.1', NODE_ENV: 'production' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    nativeChild.stdout?.pipe(output);
    nativeChild.stderr?.pipe(output);
    url = `http://127.0.0.1:${NATIVE_PORT}`;
    loadgenTarget = url;
  } else {
    chmodSync(dir, 0o777); // the container user must be able to write the profile
    await tryRun('docker', ['rm', '-f', SERVER]);
    await run('docker', [
      'run', '-d', '--name', SERVER, '--network', DOCKER_NETWORK, '--cpuset-cpus', config.cpus.server,
      '--memory', config.memory, '--memory-swap', config.memory, '-p', `127.0.0.1:${DOCKER_PORT}:3000`, '-e', 'PORT=3000',
      '-v', `${dir}:/diag`, serverImage(target.backend, target.runtime),
      'sh', '-c', `exec ${binary} ${flags.join(' ')} "$NBB_ENTRY"`,
    ]);
    url = `http://127.0.0.1:${DOCKER_PORT}`;
    loadgenTarget = `http://${SERVER}:3000`;
  }
  await waitHealthy(url);

  const args = [
    '--target', loadgenTarget, '--scenario', experiment.scenario, '--connections', String(config.loadgen.connections),
    '--workers', String(config.loadgen.workers), '--warmup', String(experiment.warmup), '--duration', String(experiment.duration),
    '--rate', String(rate),
  ];
  let loadgenJson: string;
  if (target.env === 'native') {
    await run('taskset', ['-c', config.cpus.loadgen, 'node', join(ROOT, 'bench/src/loadgen/cli.ts'), ...args, '--out', join(dir, 'loadgen.json')], { cwd: ROOT });
    loadgenJson = readFileSync(join(dir, 'loadgen.json'), 'utf8');
  } else {
    const stdout = await run('docker', ['run', '--rm', '--name', LOADGEN, '--network', DOCKER_NETWORK, '--cpuset-cpus', config.cpus.loadgen, LOADGEN_IMAGE, ...args]);
    loadgenJson = stdout.trim().split('\n').at(-1) ?? '{}';
    writeFileSync(join(dir, 'loadgen.json'), `${loadgenJson}\n`);
  }

  // Graceful stop: SIGTERM → server.close() → process.exit() → the runtime writes the profile.
  if (target.env === 'native') {
    const child = nativeChild as ChildProcess;
    const exited = new Promise<void>((resolve) => child.once('exit', () => resolve()));
    child.kill('SIGTERM');
    await Promise.race([exited, sleep(20_000).then(() => child.kill('SIGKILL'))]);
    nativeChild = null;
    await sleep(500);
  } else {
    await tryRun('docker', ['stop', '-t', '20', SERVER]);
    writeFileSync(serverLog, (await tryRun('docker', ['logs', SERVER])) ?? '');
    await tryRun('docker', ['rm', '-f', SERVER]);
  }

  const loadgen = JSON.parse(loadgenJson) as { totals?: Record<string, number>; latencyMs?: Record<string, number> };
  const result: Record<string, unknown> = {
    rate,
    throughput: loadgen.totals?.['throughput'] ?? null,
    errors: loadgen.totals?.['errors'] ?? null,
    latencyMs: loadgen.latencyMs ?? null,
  };
  if (experiment.kind === 'cpu-prof') {
    const profile = readdirSync(dir).find((file) => file.endsWith('.cpuprofile'));
    if (profile === undefined) throw new Error(`${experiment.id}: no .cpuprofile written`);
    if (profile !== 'server.cpuprofile') renameSync(join(dir, profile), join(dir, 'server.cpuprofile'));
    result['profile'] = summarizeProfile(join(dir, 'server.cpuprofile'));
  } else {
    result['gc'] = summarizeGc(readFileSync(serverLog, 'utf8'));
  }
  return result;
}

/* ------------------------------------------------------------------ analysis */

interface ProfileNode {
  id: number;
  callFrame: { functionName: string; url: string; lineNumber: number };
}

function category(frame: ProfileNode['callFrame']): string {
  const { functionName, url } = frame;
  if (functionName === '(garbage collector)') return 'gc';
  if (functionName === '(idle)') return 'idle';
  if (functionName === '(program)' || functionName === '(root)') return 'runtime/native';
  if (url === '') return 'runtime/native';
  if (url.startsWith('node:') || url.startsWith('internal/')) return 'node-core';
  if (url.includes('[native code]') || url.startsWith('bun:') || url.includes('/$bunfs/')) return 'bun-core';
  const pkg = /node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?((?:@[^/]+\/)?[^/]+)/.exec(url);
  if (pkg !== null) return pkg[1] === '@nbb/shared' ? '@nbb/shared' : (pkg[1] as string);
  if (url.includes('/shared/')) return '@nbb/shared';
  if (url.includes('/nestjs-app/')) return 'nestjs-app';
  return 'backend';
}

const shortUrl = (url: string): string =>
  url.replace(/^file:\/\//, '').replace(/^.*node_modules\/\.pnpm\/[^/]+\/node_modules\//, '').replace(/^.*\/(backend-[^/]+|shared|nestjs-app)\//, '$1/').replace(/^\/app\//, '');

function summarizeProfile(path: string): Record<string, unknown> {
  const profile = JSON.parse(readFileSync(path, 'utf8')) as { nodes: ProfileNode[]; samples: number[]; timeDeltas: number[] };
  const byId = new Map(profile.nodes.map((node) => [node.id, node]));
  const self = new Map<number, number>();
  profile.samples.forEach((id, index) => self.set(id, (self.get(id) ?? 0) + Math.max(0, profile.timeDeltas[index] ?? 0)));
  let total = 0;
  let idle = 0;
  const categories = new Map<string, number>();
  const functions = new Map<string, number>();
  for (const [id, micros] of self) {
    const node = byId.get(id);
    if (node === undefined) continue;
    const cat = category(node.callFrame);
    total += micros;
    if (cat === 'idle') {
      idle += micros;
      continue;
    }
    categories.set(cat, (categories.get(cat) ?? 0) + micros);
    const key = `${node.callFrame.functionName || '(anonymous)'} ${shortUrl(node.callFrame.url)}:${node.callFrame.lineNumber + 1}`;
    functions.set(key, (functions.get(key) ?? 0) + micros);
  }
  const busy = total - idle;
  const pct = (micros: number): number => Math.round((micros / busy) * 1000) / 10;
  return {
    sampledMs: Math.round(total / 1000),
    busyMs: Math.round(busy / 1000),
    idlePercentOfSampled: Math.round((idle / total) * 1000) / 10,
    byCategory: [...categories].sort((a, b) => b[1] - a[1]).map(([name, micros]) => ({ name, percentOfBusy: pct(micros) })),
    topSelf: [...functions].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([fn, micros]) => ({ fn, percentOfBusy: pct(micros) })),
  };
}

function summarizeGc(text: string): Record<string, unknown> {
  // e.g. "[7:0x...]    1234 ms: Scavenge 10.4 (12.1) -> 9.6 (13.1) MB, pooled: 0 MB, 1.23 / 0.00 ms  (average mu = ...) allocation failure;"
  const events: { type: string; pause: number; after: number }[] = [];
  for (const line of text.split('\n')) {
    const match = /ms: ([A-Za-z-]+(?: \([a-z ]+\))?(?: [A-Za-z-]+)?) [\d.]+ \([\d.]+\) -> ([\d.]+) \([\d.]+\) MB, (?:pooled: [\d.]+ MB, )?([\d.]+) \/ [\d.]+ ms/.exec(line);
    if (match !== null) events.push({ type: (match[1] as string).trim(), after: Number(match[2]), pause: Number(match[3]) });
  }
  const pauses = events.map((event) => event.pause).sort((a, b) => a - b);
  const quantile = (q: number): number | null => (pauses.length === 0 ? null : (pauses[Math.min(pauses.length - 1, Math.floor(q * pauses.length))] as number));
  const types = new Map<string, { count: number; totalMs: number; maxMs: number }>();
  for (const event of events) {
    const entry = types.get(event.type) ?? { count: 0, totalMs: 0, maxMs: 0 };
    entry.count++;
    entry.totalMs = Math.round((entry.totalMs + event.pause) * 100) / 100;
    entry.maxMs = Math.max(entry.maxMs, event.pause);
    types.set(event.type, entry);
  }
  return {
    events: events.length,
    totalPauseMs: Math.round(pauses.reduce((sum, value) => sum + value, 0) * 10) / 10,
    p50Ms: quantile(0.5),
    p99Ms: quantile(0.99),
    maxMs: pauses.at(-1) ?? null,
    over5Ms: pauses.filter((value) => value > 5).length,
    over10Ms: pauses.filter((value) => value > 10).length,
    heapAfterMaxMB: events.length === 0 ? null : Math.max(...events.map((event) => event.after)),
    byType: Object.fromEntries(types),
  };
}

/* ------------------------------------------------------------------ heap configuration */

const NODE_HEAP = `const v8=require('v8');const h=v8.getHeapStatistics();console.log(JSON.stringify({heapSizeLimitMiB:+(h.heap_size_limit/2**20).toFixed(1),spaces:Object.fromEntries(v8.getHeapSpaceStatistics().map(s=>[s.space_name,+(s.space_size/2**20).toFixed(2)])),rssMiB:+(process.memoryUsage().rss/2**20).toFixed(1)}))`;
const BUN_HEAP = `const s=require('bun:jsc').heapStats();console.log(JSON.stringify({heapSizeMiB:+(s.heapSize/2**20).toFixed(2),heapCapacityMiB:+(s.heapCapacity/2**20).toFixed(2),rssMiB:+(process.memoryUsage().rss/2**20).toFixed(1)}))`;

async function heapConfig(): Promise<Record<string, unknown>> {
  const result: Record<string, unknown> = {};
  for (const runtime of ['node24', 'node26', 'bun'] as const) {
    const binary = runtime === 'bun' ? 'bun' : 'node';
    const script = runtime === 'bun' ? BUN_HEAP : NODE_HEAP;
    const out = await tryRun('docker', [
      'run', '--rm', '--cpuset-cpus', config.cpus.server, '--memory', config.memory, '--memory-swap', config.memory,
      '--entrypoint', binary, serverImage('node-http', runtime), '-e', script,
    ]);
    result[`${runtime}-docker-${config.memory}`] = out === null ? null : JSON.parse(out);
    // Node.js 26 is Docker-only by policy: a container WITHOUT a memory limit is the closest available proxy for its
    // native heap sizing (V8 sizes the heap from the memory it can see). Node.js 24 and Bun are measured both ways,
    // which shows how far "Docker without limit" matches "native" on this machine.
    const unlimited = await tryRun('docker', ['run', '--rm', '--cpuset-cpus', config.cpus.server, '--entrypoint', binary, serverImage('node-http', runtime), '-e', script]);
    result[`${runtime}-docker-nolimit`] = unlimited === null ? null : JSON.parse(unlimited);
    if (runtime !== 'node26') {
      const native = await tryRun(binary, ['-e', script]);
      result[`${runtime}-native`] = native === null ? null : JSON.parse(native);
    }
  }
  return result;
}

/* ------------------------------------------------------------------ main */

const selected = config.experiments.filter((experiment) => values.only === undefined || values.only.split(',').includes(experiment.id));
const rows: string[] = [];
let failures = 0;
await tryRun('docker', ['network', 'create', DOCKER_NETWORK]);
for (const experiment of selected) {
  const dir = join(outRoot, experiment.id);
  const resultFile = join(dir, 'result.json');
  let result: Record<string, unknown>;
  if (existsSync(resultFile)) {
    result = JSON.parse(readFileSync(resultFile, 'utf8')) as Record<string, unknown>;
    log(`${experiment.id}: done earlier, skipped`);
  } else {
    mkdirSync(dir, { recursive: true });
    log(`${experiment.id}: start`);
    try {
      const data = experiment.kind === 'heap-config' ? await heapConfig() : await loadExperiment(experiment, dir);
      result = { ...experiment, finishedAt: new Date().toISOString(), ...data };
      writeFileSync(resultFile, `${JSON.stringify(result, null, 1)}\n`);
      log(`${experiment.id}: done`);
    } catch (error) {
      failures++;
      log(`${experiment.id}: FAILED ${(error as Error).message}`);
      await cleanup();
      continue;
    }
  }
  if (experiment.kind === 'heap-config') {
    rows.push(`| ${experiment.id} | — | heap-config | — | — | — | — | ${Object.entries(result).filter(([key]) => key.includes('-')).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('<br>')} |`);
    continue;
  }
  const latency = result['latencyMs'] as Record<string, number> | null;
  const profile = result['profile'] as { byCategory: { name: string; percentOfBusy: number }[] } | undefined;
  const gc = result['gc'] as { events: number; totalPauseMs: number; p99Ms: number | null; maxMs: number | null; over5Ms: number } | undefined;
  const detail =
    profile !== undefined
      ? profile.byCategory.slice(0, 6).map((entry) => `${entry.name} ${entry.percentOfBusy}%`).join(', ')
      : gc !== undefined
        ? `GC events ${gc.events}, total ${gc.totalPauseMs} ms, p99 ${gc.p99Ms} ms, max ${gc.maxMs} ms, > 5 ms: ${gc.over5Ms}`
        : '';
  rows.push(`| ${experiment.id} | ${(experiment as LoadExperiment).target} | ${experiment.kind} | ${String(result['rate'])} | ${Math.round(Number(result['throughput']))} | ${latency?.['p99'] ?? '—'} | ${latency?.['p999'] ?? '—'} | ${detail} |`);
}
writeFileSync(
  join(outRoot, 'summary.md'),
  [
    `# Diagnostics — ${config.name}`,
    '',
    'Profiling and GC tracing perturb the measured process: these runs explain the main results, they are not part of them.',
    'Rates are open-model arrival rates (req/s); latency in ms from the intended send time.',
    '',
    '| Experiment | Target | Kind | Rate | Achieved req/s | p99 | p99.9 | Findings (share of busy CPU time / GC) |',
    '|---|---|---|---|---|---|---|---|',
    ...rows,
    '',
  ].join('\n'),
);
log(`diagnostics: ${selected.length - failures}/${selected.length} experiments completed; summary in ${relative(ROOT, join(outRoot, 'summary.md'))}`);
process.exitCode = failures === 0 ? 0 : 1;
