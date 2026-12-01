/**
 * Benchmark harness.
 *
 *   node bench/src/harness/run.ts --plan bench/plans/pilot.json [--only express@node24-native] [--out results/<id>]
 *                                 [--skip-build] [--dry-run]
 *
 * For every target (backend × runtime × environment) it: builds artefacts, runs the black-box
 * contract suite on a fresh server, measures cold starts, then executes the planned load runs.
 * Every load run uses a fresh server process/container, samples server CPU and RSS exactly at the
 * load generator's phase markers, and stores one raw JSON record per run.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer as createNetServer } from 'node:net';
import { dirname, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { createRandom } from '@nbb/shared';
import { compare, decodeGolden, transcript, type EquivalenceResult } from '../equivalence/check.ts';
import { buildSummary } from '../report/summarize.ts';
import {
  BACKENDS,
  DOCKER_HOST_PORT,
  LOADGEN_IMAGE,
  NATIVE_PORT,
  ROOT,
  RUNTIMES,
  loadPlan,
  serverImage,
  targetId,
  type Plan,
  type ScenarioRun,
  type TargetRef,
} from './config.ts';
import { captureEnvironment } from './environment.ts';
import { readCpuTimes, summarizeHostCpu, type CpuTimes } from './hostcpu.ts';
import { runLoadgen, type LoadgenResult, type Phase } from './loadgen-runner.ts';
import { cleanEnv, median, run, sleep } from './proc.ts';
import { cleanupOwnedResources, ensureDockerNetwork, startServer, type ResourceSample } from './servers.ts';

const { values } = parseArgs({
  options: {
    plan: { type: 'string', default: 'bench/plans/pilot.json' },
    out: { type: 'string' },
    only: { type: 'string' },
    'skip-build': { type: 'boolean', default: false },
    /** Build TypeScript and all Docker images of the plan, write <out>/images.lock.json and exit. */
    'build-only': { type: 'boolean', default: false },
    /** With --skip-build: refuse to measure unless every image still has the ID recorded in this lock file. */
    'image-lock': { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
    /** Continue an interrupted run in the same --out directory: completed steps are kept and skipped. */
    resume: { type: 'boolean', default: false },
  },
});

const plan = loadPlan(join(ROOT, values.plan));
const targets = plan.targets.filter((target) => values.only === undefined || values.only.split(',').includes(targetId(target)));
const outDir = join(ROOT, values.out ?? `results/${new Date().toISOString().slice(0, 10)}-${plan.name}`);
const LOADGEN_SEED = 1;
const GOLDEN = join(ROOT, 'bench/fixtures/equivalence-golden.ndjson');

const startedAt = Date.now();

/** Machine-readable progress, rewritten after every step (independent of anything watching the run). */
const progress = {
  plan: plan.name,
  planFile: values.plan,
  status: 'running' as 'running' | 'completed' | 'interrupted' | 'failed' | 'interference',
  startedAt: new Date(startedAt).toISOString(),
  updatedAt: new Date(startedAt).toISOString(),
  outDir: relative(ROOT, outDir),
  targets: 0,
  runsPlanned: 0,
  runsMeasured: 0,
  runsResumed: 0,
  runsFailed: [] as { target: string; key: string; repetition: number; error: string }[],
  /** Measurements discarded because of hypervisor steal (re-measured; records under disturbed/). */
  runsDisturbed: 0,
  excludedTargets: [] as { target: string; reason: string }[],
  current: null as string | null,
  lastCheckpoint: null as string | null,
  resumeCommand: `node bench/src/harness/run.ts --plan ${values.plan} --out ${relative(ROOT, outDir)} --resume`,
};
function saveProgress(update: Partial<typeof progress> = {}): void {
  Object.assign(progress, update, { updatedAt: new Date().toISOString() });
  try {
    writeJson(join(outDir, `progress-${plan.name}.json`), progress);
  } catch {
    // progress is best effort; never fail a run because of it
  }
}

function log(message: string): void {
  const elapsed = Math.round((Date.now() - startedAt) / 1_000);
  const stamp = `${String(Math.floor(elapsed / 60)).padStart(3, ' ')}m${String(elapsed % 60).padStart(2, '0')}s`;
  process.stdout.write(`[${stamp}] ${message}\n`);
}

function writeJson(path: string, value: unknown): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 1)}\n`);
}

function shuffled<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  const random = createRandom(seed);
  for (let index = copy.length - 1; index > 0; index--) {
    const swap = random.int(0, index);
    [copy[index], copy[swap]] = [copy[swap] as T, copy[index] as T];
  }
  return copy;
}

/* ------------------------------------------------------------------ preflight */

function assertPortFree(port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const probe = createNetServer();
    probe.once('error', () => reject(new Error(`port ${port} is in use; stop the process using it before benchmarking`)));
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolve()));
  });
}

async function preflight(): Promise<void> {
  await assertPortFree(NATIVE_PORT);
  await assertPortFree(DOCKER_HOST_PORT);
  for (const target of targets.filter((item) => item.env === 'native')) {
    const runtime = RUNTIMES[target.runtime];
    const command = runtime.nativeCommand as string;
    const version = (await run(command, ['--version'])).trim().replace(/^v/, '');
    if (version !== runtime.version) {
      throw new Error(`${targetId(target)}: native ${command} is ${version}, plan requires ${runtime.version}`);
    }
  }
  if (values['skip-build']) {
    if (values['image-lock'] !== undefined) await verifyImageLock(values['image-lock']);
    return;
  }

  log('build: TypeScript (tsc -b)');
  const dirs = [...new Set(targets.map((target) => BACKENDS[target.backend]?.dir as string))];
  await run(join(ROOT, 'node_modules/.bin/tsc'), ['-b', 'shared', ...dirs], { cwd: ROOT });

  const dockerTargets = targets.filter((target) => target.env === 'docker');
  if (dockerTargets.length === 0) return;
  await ensureDockerNetwork();
  const built = new Set<string>();
  for (const target of dockerTargets) {
    const image = serverImage(target.backend, target.runtime);
    if (built.has(image)) continue;
    built.add(image);
    log(`build: ${image}`);
    await run('docker', [
      'build', '-q', ...DOCKER_BUILD_FLAGS, '-f', 'docker/backend.Dockerfile', '--build-arg', `BACKEND=${BACKENDS[target.backend]?.dir}`,
      '--build-arg', `ENTRY=${BACKENDS[target.backend]?.entry}`,
      '--target', RUNTIMES[target.runtime].dockerTarget, '-t', image, '.',
    ], { cwd: ROOT });
    const runtime = RUNTIMES[target.runtime];
    const binary = target.runtime === 'bun' ? 'bun' : 'node';
    const version = (await run('docker', ['run', '--rm', '--entrypoint', binary, image, '--version'])).trim().replace(/^v/, '');
    if (version !== runtime.version) throw new Error(`${image}: runtime ${version}, plan requires ${runtime.version}`);
  }
  log(`build: ${LOADGEN_IMAGE}`);
  await run('docker', ['build', '-q', ...DOCKER_BUILD_FLAGS, '-f', 'docker/loadgen.Dockerfile', '-t', LOADGEN_IMAGE, '.'], { cwd: ROOT });
}

/**
 * Reproducible image IDs. With the containerd image store (Docker Desktop, Docker Engine 29) BuildKit
 * attaches provenance/SBOM attestations that carry a build timestamp, so every rebuild — even a fully
 * cached one — produced a new image ID (observed between the stages of the 2026-12-01-m4max study).
 * Attestations are disabled and base images are pinned by digest (docker/base-images.json).
 */
const DOCKER_BUILD_FLAGS: string[] = (() => {
  const flags = ['--provenance=false', '--sbom=false'];
  const file = join(ROOT, 'docker/base-images.json');
  if (existsSync(file)) {
    const pins = JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>;
    for (const name of ['NODE24_IMAGE', 'NODE26_IMAGE', 'BUN_IMAGE']) {
      if (pins[name] !== undefined) flags.push('--build-arg', `${name}=${pins[name]}`);
    }
  }
  return flags;
})();

interface ImageLock {
  createdAt: string;
  baseImages: Record<string, string>;
  images: Record<string, { id: string; runtime: string }>;
}

async function imageId(image: string): Promise<string> {
  return (await run('docker', ['image', 'inspect', '-f', '{{.Id}}', image])).trim();
}

async function writeImageLock(): Promise<void> {
  const lock: ImageLock = {
    createdAt: new Date().toISOString(),
    baseImages: existsSync(join(ROOT, 'docker/base-images.json'))
      ? (JSON.parse(readFileSync(join(ROOT, 'docker/base-images.json'), 'utf8')) as Record<string, string>)
      : {},
    images: {},
  };
  const images = [...new Set(targets.filter((target) => target.env === 'docker').map((target) => serverImage(target.backend, target.runtime)))];
  for (const image of [...images, LOADGEN_IMAGE]) {
    const bun = image.endsWith(':bun');
    const runtime = (await run('docker', ['run', '--rm', '--entrypoint', bun ? 'bun' : 'node', image, bun ? '--revision' : '--version'])).trim();
    lock.images[image] = { id: await imageId(image), runtime };
  }
  writeJson(join(outDir, 'images.lock.json'), lock);
  log(`build-only: ${Object.keys(lock.images).length} images locked in ${relative(ROOT, join(outDir, 'images.lock.json'))}`);
}

async function verifyImageLock(path: string): Promise<void> {
  const lock = JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as ImageLock;
  const needed = [...new Set(targets.filter((target) => target.env === 'docker').map((target) => serverImage(target.backend, target.runtime)))];
  if (needed.length > 0) needed.push(LOADGEN_IMAGE);
  for (const image of needed) {
    const expected = lock.images[image]?.id;
    const actual = await imageId(image).catch(() => 'missing');
    if (expected !== actual) throw new Error(`image ${image} is ${actual}, lock ${path} expects ${expected ?? 'no entry'}`);
  }
  log(`images verified against ${path} (${needed.length})`);
}

/* ------------------------------------------------------------------ contract & cold start */

const failedTargets = new Set<string>();

async function contractTests(target: TargetRef): Promise<void> {
  const id = targetId(target);
  const server = await startServer(target, plan);
  const began = performance.now();
  let output = '';
  let passed = false;
  try {
    output = await run(
      'node',
      ['--test', '--test-concurrency=1', '--test-reporter=tap', 'bench/src/contract/*.test.ts'],
      { cwd: ROOT, env: cleanEnv({ TARGET_URL: server.hostUrl }) },
    );
    passed = true;
  } catch (error) {
    output = String((error as { stdout?: string }).stdout ?? error);
  }
  const durationMs = performance.now() - began;
  await server.stop();
  const count = (name: string) => Number(new RegExp(`^# ${name} (\\d+)`, 'm').exec(output)?.[1] ?? Number.NaN);
  const record = { target: id, passed, tests: count('tests'), pass: count('pass'), fail: count('fail'), durationMs };
  writeJson(join(outDir, 'contract', `${id}.json`), { ...record, tap: passed ? undefined : output });
  log(`contract ${id}: ${passed ? 'PASS' : 'FAIL'} ${record.pass}/${record.tests} in ${Math.round(durationMs)} ms`);
  if (!passed) failedTargets.add(id);
}

/** Differential check of full response content against the golden transcript (fresh server). */
async function equivalenceCheck(target: TargetRef): Promise<void> {
  const id = targetId(target);
  const server = await startServer(target, plan);
  let result: EquivalenceResult;
  try {
    result = compare(decodeGolden(readFileSync(GOLDEN, 'utf8'), []), await transcript(server.hostUrl));
  } finally {
    await server.stop();
  }
  writeJson(join(outDir, 'equivalence', `${id}.json`), { target: id, ...result, mismatches: result.mismatches.slice(0, 50) });
  log(
    `equivalence ${id}: ${result.passed ? 'PASS' : 'FAIL'} ${result.compared - result.mismatches.length}/${result.compared} responses identical` +
      (result.byteDifferences > 0 ? ` (${result.byteDifferences} differ only in serialisation bytes)` : ''),
  );
  if (!result.passed) failedTargets.add(id);
}

async function coldStarts(target: TargetRef): Promise<void> {
  if (plan.coldStarts === 0) return; // plans without cold starts (sentinels, curves, supplements): no empty record
  const id = targetId(target);
  const samples: { startupWallMs: number; inProcessStartupMs: number | null; idleRssBytes: number; idleCpuSeconds: number }[] = [];
  for (let attempt = 0; attempt < plan.coldStarts; attempt++) {
    const server = await startServer(target, plan);
    const startupWallMs = server.startupWallMs;
    await sleep(plan.idleSettleSeconds * 1_000);
    const idle = await server.sample();
    await server.stop();
    samples.push({
      startupWallMs,
      inProcessStartupMs: server.ready?.startupMs ?? null,
      idleRssBytes: idle.rssBytes,
      idleCpuSeconds: idle.cpuSeconds,
    });
  }
  writeJson(join(outDir, 'coldstart', `${id}.json`), { target: id, samples });
  log(
    `coldstart ${id}: wall ${median(samples.map((s) => s.startupWallMs)).toFixed(0)} ms, in-process ${median(
      samples.map((s) => s.inProcessStartupMs ?? Number.NaN),
    ).toFixed(0)} ms, idle RSS ${(median(samples.map((s) => s.idleRssBytes)) / 2 ** 20).toFixed(1)} MiB`,
  );
}

/* ------------------------------------------------------------------ load runs */

const closedThroughput = new Map<string, number[]>();

/**
 * Hypervisor interference policy (Linux guests; no-op on macOS where /proc/stat is absent). Overridable through
 * the environment (the orchestrator passes its profile values):
 * - quiet gate: before each run the guest-wide steal over the idle-settle window must be <= NBB_QUIET_STEAL_PERCENT,
 *   otherwise the harness waits (5 s probes) up to NBB_QUIET_TIMEOUT_SECONDS, then aborts with exit code 75;
 * - invalidity: a run whose server or generator vCPUs saw steal > NBB_MAX_RUN_STEAL_PERCENT is not recorded as a
 *   result (kept under disturbed/ for transparency) and is re-measured up to NBB_REMEASURE times; if it stays
 *   disturbed, the harness aborts with exit code 75 so that the orchestrator pauses until the host is quiet.
 */
const INTERFERENCE = {
  quietStealPercent: Number(process.env['NBB_QUIET_STEAL_PERCENT'] ?? 1),
  quietTimeoutSeconds: Number(process.env['NBB_QUIET_TIMEOUT_SECONDS'] ?? 300),
  maxRunStealPercent: Number(process.env['NBB_MAX_RUN_STEAL_PERCENT'] ?? 3),
  remeasure: Number(process.env['NBB_REMEASURE'] ?? 2),
};
export const EXIT_INTERFERENCE = 75;
class InterferenceError extends Error {}
class DisturbedRunError extends Error {}

async function waitForQuiet(start: CpuTimes | null): Promise<void> {
  if (start === null) return;
  const steal = (from: CpuTimes | null): number => summarizeHostCpu(from, readCpuTimes(), undefined, undefined)?.['all']?.stealPercent ?? 0;
  let current = steal(start);
  if (current <= INTERFERENCE.quietStealPercent) return;
  const deadline = Date.now() + INTERFERENCE.quietTimeoutSeconds * 1_000;
  log(`host not quiet (steal ${current.toFixed(2)}% > ${INTERFERENCE.quietStealPercent}%): waiting up to ${INTERFERENCE.quietTimeoutSeconds} s`);
  while (Date.now() < deadline) {
    const probe = readCpuTimes();
    await sleep(5_000);
    current = steal(probe);
    if (current <= INTERFERENCE.quietStealPercent) {
      log(`host quiet again (steal ${current.toFixed(2)}%)`);
      return;
    }
  }
  throw new InterferenceError(`steal stayed above ${INTERFERENCE.quietStealPercent}% for ${INTERFERENCE.quietTimeoutSeconds} s (last ${current.toFixed(2)}%)`);
}

function resolveRate(target: TargetRef, spec: ScenarioRun): number | null {
  if (spec.model === 'closed' || spec.rate === undefined) return null;
  if (!spec.rate.endsWith('%')) return Number(spec.rate);
  let base = closedThroughput.get(`${targetId(target)}|${spec.rateBase}`);
  if ((base === undefined || base.length === 0) && plan.rateBaseDir !== undefined) {
    // Baseline from another plan's results (e.g. the main series), read from its run records.
    const dir = join(outDir, plan.rateBaseDir, 'runs', targetId(target), spec.rateBase ?? '');
    base = existsSync(dir)
      ? readdirSync(dir)
          .filter((file) => /^rep-\d+\.json$/.test(file))
          .map((file) => (JSON.parse(readFileSync(join(dir, file), 'utf8')) as { loadgen: LoadgenResult }).loadgen.totals.throughput)
      : [];
  }
  if (base === undefined || base.length === 0) throw new Error(`no closed baseline ${spec.rateBase} for ${targetId(target)}`);
  return (median(base) * Number(spec.rate.slice(0, -1))) / 100;
}

function readJson<T>(path: string): T | null {
  if (!values.resume || !existsSync(path)) return null;
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

async function measure(target: TargetRef, spec: ScenarioRun, repetition: number): Promise<'measured' | 'resumed'> {
  const id = targetId(target);
  const previous = readJson<{ loadgen: LoadgenResult }>(join(outDir, 'runs', id, spec.key, `rep-${repetition}.json`));
  if (previous !== null) {
    if (spec.model === 'closed') {
      const key = `${id}|${spec.key}`;
      closedThroughput.set(key, [...(closedThroughput.get(key) ?? []), previous.loadgen.totals.throughput]);
    }
    return 'resumed';
  }
  const rate = resolveRate(target, spec);
  const server = await startServer(target, plan);
  const settleStart = readCpuTimes();
  await sleep(plan.idleSettleSeconds * 1_000);
  try {
    await waitForQuiet(settleStart);
  } catch (error) {
    await server.stop();
    throw error;
  }
  const idle = await server.sample();

  const timeline: ResourceSample[] = [];
  let sampling = false;
  const sampler = setInterval(() => {
    if (sampling) return;
    sampling = true;
    server
      .sample()
      .then((sample) => timeline.push(sample))
      .catch(() => undefined)
      .finally(() => {
        sampling = false;
      });
  }, 1_000);

  const phaseSamples = new Map<Phase, Promise<ResourceSample>>();
  const hostSnapshots = new Map<Phase, CpuTimes | null>();
  let loadgen: LoadgenResult;
  try {
    loadgen = await runLoadgen(
      {
        env: target.env,
        targetUrl: server.loadgenUrl,
        scenario: spec.scenario,
        connections: spec.connections,
        warmup: spec.warmup,
        duration: spec.duration,
        rate,
        seed: LOADGEN_SEED,
      },
      plan,
      (phase) => {
        if (phase === 'measure' || phase === 'end') {
          hostSnapshots.set(phase, readCpuTimes());
          phaseSamples.set(phase, server.sample());
        }
      },
    );
  } finally {
    clearInterval(sampler);
  }
  const measureStart = await phaseSamples.get('measure');
  const measureEnd = await phaseSamples.get('end');
  await sleep(plan.postLoadSettleSeconds * 1_000);
  const post = await server.sample();
  const stopped = await server.stop();
  if (measureStart === undefined || measureEnd === undefined) throw new Error('missing phase samples');

  const intervalSeconds = (measureEnd.at - measureStart.at) / 1_000;
  const cpuSeconds = measureEnd.cpuSeconds - measureStart.cpuSeconds;
  const throughput = loadgen.totals.throughput;
  const allSamples = [idle, measureStart, measureEnd, post, ...timeline];
  const record = {
    schema: 'nbb.run.v1',
    target: { id, ...target, framework: BACKENDS[target.backend]?.framework, runtimeVersion: RUNTIMES[target.runtime].version },
    run: { ...spec, repetition, resolvedRate: rate, loadgenSeed: LOADGEN_SEED },
    startedAt: new Date(Date.now()).toISOString(),
    server: {
      startupWallMs: server.startupWallMs,
      inProcessStartupMs: server.ready?.startupMs ?? null,
      runtimeReported: server.ready?.runtime ?? null,
      idle,
      measureStart,
      measureEnd,
      post,
      timeline,
      peakRssBytes: Math.max(...allSamples.map((sample) => sample.rssBytes)),
      kernelPeakRssBytes: post.peakRssBytes ?? null,
      cpu: {
        seconds: cpuSeconds,
        intervalSeconds,
        utilizationCores: cpuSeconds / intervalSeconds,
        perRequestUs: (cpuSeconds * 1e6) / (throughput * intervalSeconds),
      },
      exitCode: stopped.exitCode,
      outputTail: stopped.output.split('\n').slice(-20).join('\n'),
    },
    /** Linux: busy / steal / iowait of the server, generator and remaining vCPUs during the measurement window. */
    hostCpu: summarizeHostCpu(
      hostSnapshots.get('measure') ?? null,
      hostSnapshots.get('end') ?? null,
      target.env === 'docker' ? plan.docker.serverCpus : plan.native?.serverCpus,
      target.env === 'docker' ? plan.docker.loadgenCpus : plan.native?.loadgenCpus,
    ),
    loadgen,
  };
  const runSteal = Math.max(record.hostCpu?.['server']?.stealPercent ?? 0, record.hostCpu?.['loadgen']?.stealPercent ?? 0);
  if (runSteal > INTERFERENCE.maxRunStealPercent) {
    // Not a result: kept outside runs/ (summaries never read it) for transparency, then re-measured by the caller.
    writeJson(join(outDir, 'disturbed', id, spec.key, `rep-${repetition}-${Date.now()}.json`), record);
    throw new DisturbedRunError(`steal ${runSteal.toFixed(2)}% on benchmark vCPUs > ${INTERFERENCE.maxRunStealPercent}%`);
  }
  writeJson(join(outDir, 'runs', id, spec.key, `rep-${repetition}.json`), record);

  if (spec.model === 'closed') {
    const key = `${id}|${spec.key}`;
    closedThroughput.set(key, [...(closedThroughput.get(key) ?? []), throughput]);
  }
  const latency = loadgen['latencyMs'] as { p50: number; p99: number };
  const lag = loadgen['scheduleLagMs'] as { p99: number };
  const generator = loadgen['generator'] as { maxEventLoopUtilization: number };
  // Closed model: worker event-loop utilisation shows generator saturation.
  // Open model: workers spin by design, so dispatch precision (schedule lag) is the health signal.
  const generatorHealth =
    spec.model === 'closed' ? `genELU ${generator.maxEventLoopUtilization.toFixed(2)}` : `genLag p99 ${(lag.p99 * 1_000).toFixed(0)} µs`;
  log(
    `${spec.key.padEnd(22)} ${id.padEnd(24)} rep ${repetition}: ${throughput.toFixed(0).padStart(6)} req/s` +
      `  p50 ${latency.p50.toFixed(2)} ms  p99 ${latency.p99.toFixed(2)} ms  cpu ${record.server.cpu.perRequestUs.toFixed(1)} µs/req` +
      `  (${record.server.cpu.utilizationCores.toFixed(2)} cores)  rss ${(record.server.peakRssBytes / 2 ** 20).toFixed(0)} MiB` +
      `  err ${(loadgen.totals.errorRate * 100).toFixed(2)}%  ${generatorHealth}`,
  );
  if (loadgen.totals.errorRate > 0.001) log(`WARNING ${id} ${spec.key}: error rate ${(loadgen.totals.errorRate * 100).toFixed(2)}%`);
  if (spec.model === 'closed' && generator.maxEventLoopUtilization > 0.85) log(`WARNING ${id} ${spec.key}: load generator near saturation`);
  if (spec.model === 'open' && lag.p99 > 0.5) log(`WARNING ${id} ${spec.key}: generator dispatch lag p99 ${lag.p99} ms`);
  return 'measured';
}

/* ------------------------------------------------------------------ main */

function estimateSeconds(): number {
  // Measured in the pilot: ≈ 6 s of fixed overhead per run (start, login, settle phases, stop).
  const perRun = (spec: ScenarioRun) => spec.warmup + spec.duration + plan.idleSettleSeconds + plan.postLoadSettleSeconds + 1.5;
  const runs = plan.runs.reduce((sum, spec) => sum + perRun(spec) * spec.repetitions, 0);
  const fixed = (plan.contractTests ? 12 : 0) + plan.coldStarts * (plan.idleSettleSeconds + 2);
  return targets.length * (runs + fixed);
}

async function main(): Promise<void> {
  log(`plan "${plan.name}": ${targets.length} target(s), ${plan.runs.length} run type(s); estimated ${(estimateSeconds() / 60).toFixed(0)} min`);
  log(`results → ${relative(ROOT, outDir)}`);
  if (values['dry-run']) return;

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => {
      log(`received ${signal}: stopping, removing benchmark-owned containers/processes`);
      saveProgress({ status: 'interrupted' });
      void cleanupOwnedResources().finally(() => process.exit(130));
    });
  }
  await preflight();
  mkdirSync(outDir, { recursive: true });
  if (values['build-only']) {
    await writeImageLock();
    process.exit(0);
  }
  const environmentFile = join(outDir, values.resume && existsSync(join(outDir, 'environment.json')) ? 'environment-resume.json' : 'environment.json');
  writeJson(environmentFile, await captureEnvironment(plan));

  // A failing target is reported and excluded; it never aborts the whole (night-long) run.
  const guarded = async (label: string, target: TargetRef, step: () => Promise<void>) => {
    saveProgress({ current: `${label} ${targetId(target)}` });
    try {
      await step();
      saveProgress({ lastCheckpoint: `${label} ${targetId(target)}` });
    } catch (error) {
      failedTargets.add(targetId(target));
      log(`ERROR ${label} ${targetId(target)}: ${(error as Error).message}`);
      progress.excludedTargets.push({ target: targetId(target), reason: `${label}: ${(error as Error).message}` });
      await cleanupOwnedResources();
    }
  };
  saveProgress({ targets: targets.length });
  if (plan.contractTests) {
    for (const target of targets) {
      const id = targetId(target);
      const contract = readJson<{ passed: boolean }>(join(outDir, 'contract', `${id}.json`));
      const equivalence = readJson<{ passed: boolean }>(join(outDir, 'equivalence', `${id}.json`));
      if (contract !== null && equivalence !== null) {
        if (!contract.passed || !equivalence.passed) failedTargets.add(id);
        continue;
      }
      await guarded('contract', target, () => contractTests(target));
      if (!failedTargets.has(id)) await guarded('equivalence', target, () => equivalenceCheck(target));
      if (failedTargets.has(id) && !progress.excludedTargets.some((item) => item.target === id)) {
        progress.excludedTargets.push({ target: id, reason: 'contract or equivalence check failed' });
      }
    }
  }
  const healthy = targets.filter((target) => !failedTargets.has(targetId(target)));
  saveProgress({ runsPlanned: healthy.length * plan.runs.reduce((sum, spec) => sum + spec.repetitions, 0) });
  for (const target of healthy) {
    if (readJson(join(outDir, 'coldstart', `${targetId(target)}.json`)) !== null) continue;
    await guarded('coldstart', target, () => coldStarts(target));
  }

  const closed = plan.runs.filter((spec) => spec.model === 'closed');
  const open = plan.runs.filter((spec) => spec.model === 'open');
  for (const group of [closed, open]) {
    const rounds = Math.max(0, ...group.map((spec) => spec.repetitions));
    for (let repetition = 1; repetition <= rounds; repetition++) {
      for (const target of shuffled(healthy, plan.shuffleSeed + repetition)) {
        for (const spec of group) {
          if (repetition > spec.repetitions) continue;
          const rep = repetition + (plan.repetitionOffset ?? 0);
          const label = `${targetId(target)} ${spec.key} rep ${rep}`;
          saveProgress({ current: label });
          // One retry after cleanup for technical failures (e.g. a container that did not start); never more.
          // Disturbed runs (hypervisor steal) are re-measured up to INTERFERENCE.remeasure times; beyond that the
          // harness stops (exit 75, resumable) instead of recording a result under interference.
          let technicalFailures = 0;
          let disturbed = 0;
          for (;;) {
            try {
              const outcome = await measure(target, spec, rep);
              if (outcome === 'measured') progress.runsMeasured++;
              else progress.runsResumed++;
              saveProgress({ lastCheckpoint: label });
              break;
            } catch (error) {
              if (error instanceof InterferenceError) throw error;
              if (error instanceof DisturbedRunError) {
                disturbed++;
                progress.runsDisturbed++;
                log(`DISTURBED ${label}: ${error.message} — not recorded (${disturbed}/${INTERFERENCE.remeasure} re-measurements)`);
                saveProgress();
                if (disturbed > INTERFERENCE.remeasure) throw new InterferenceError(`${label}: disturbed in ${disturbed} consecutive measurements`);
                await sleep(10_000);
                continue;
              }
              technicalFailures++;
              log(`ERROR ${label} (attempt ${technicalFailures}/2): ${(error as Error).message}`);
              await cleanupOwnedResources();
              await sleep(3_000);
              if (technicalFailures === 2) {
                progress.runsFailed.push({ target: targetId(target), key: spec.key, repetition: rep, error: (error as Error).message });
                saveProgress();
                break;
              }
            }
          }
        }
      }
    }
  }

  buildSummary(outDir);
  saveProgress({ status: 'completed', current: null });
  log(`done. summary → ${relative(ROOT, join(outDir, 'summary.md'))}`);
}

main().catch(async (error: unknown) => {
  if (error instanceof InterferenceError) {
    // Fail closed: no measurement under persistent interference. Resumable; the orchestrator waits for a quiet host.
    log(`INTERFERENCE ${error.message}: stopping (exit ${EXIT_INTERFERENCE}); completed runs are kept`);
    saveProgress({ status: 'interference' });
    await cleanupOwnedResources();
    process.exit(EXIT_INTERFERENCE);
  }
  log(`FATAL ${(error as Error).stack ?? error}`);
  saveProgress({ status: 'failed' });
  await cleanupOwnedResources();
  process.exit(1);
});
