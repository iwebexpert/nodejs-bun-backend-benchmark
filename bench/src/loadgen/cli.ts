/**
 * nbb-loadgen — HTTP/1.1 keep-alive load generator for the Order Lab contract.
 *
 *   node bench/src/loadgen/cli.ts --target http://127.0.0.1:3000 --scenario mixed \
 *        --connections 64 --workers 4 --warmup 10 --duration 30 [--rate 5000] [--out result.json]
 *
 * Closed model (default): N connections, each with exactly one request in flight (max throughput).
 * Open model (--rate): constant arrival rate, latency measured from the intended send time
 * (coordinated-omission corrected), like wrk2 / oha --latency-correction.
 * Phase markers are written to stderr as JSON lines so a harness can sample server CPU/RSS precisely.
 */
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { createDataset, customerEmail, FIRST_CUSTOMER_ID, SEED_PASSWORDS } from '@nbb/shared';
import { encodeHistogram, mergeEncoded, summarize } from './histogram.ts';
import type { WorkerConfig, WorkerResult, WorkerToMain } from './protocol.ts';
import { buildScenario, POOL_SIZE, SCENARIOS, type BuiltScenario, type ScenarioContext } from './scenarios.ts';

const { values } = parseArgs({
  options: {
    target: { type: 'string' },
    scenario: { type: 'string', default: 'mixed' },
    connections: { type: 'string', default: '64' },
    workers: { type: 'string', default: '4' },
    warmup: { type: 'string', default: '10' },
    duration: { type: 'string', default: '30' },
    rate: { type: 'string' },
    timeout: { type: 'string', default: '30' },
    seed: { type: 'string', default: '1' },
    customers: { type: 'string', default: '20' },
    /** Diagnostic mode: replay a single fixed GET path instead of a scenario (e.g. for cross-checks with other tools). */
    path: { type: 'string' },
    out: { type: 'string' },
  },
});

function positiveNumber(name: string, raw: string | undefined, integer = true): number {
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0 || (integer && !Number.isInteger(value))) {
    throw new Error(`--${name} must be a positive ${integer ? 'integer' : 'number'}, got ${raw}`);
  }
  return value;
}

const target = (values.target ?? '').replace(/\/$/, '');
if (!/^https?:\/\//.test(target)) throw new Error('--target http(s)://host:port is required');
const connections = positiveNumber('connections', values.connections);
const workerCount = Math.min(positiveNumber('workers', values.workers), connections);
const warmupSeconds = Number(values.warmup);
if (!Number.isFinite(warmupSeconds) || warmupSeconds < 0) throw new Error('--warmup must be >= 0');
const durationSeconds = positiveNumber('duration', values.duration, false);
const rate = values.rate === undefined ? null : positiveNumber('rate', values.rate, false);
const timeoutSeconds = positiveNumber('timeout', values.timeout, false);
const seed = positiveNumber('seed', values.seed);
const customerCount = positiveNumber('customers', values.customers);

const emit = (event: Record<string, unknown>): void => {
  process.stderr.write(`${JSON.stringify({ ...event, at: Date.now() })}\n`);
};

async function login(email: string, password: string): Promise<string> {
  const response = await fetch(`${target}/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (response.status !== 200) throw new Error(`login ${email} failed: ${response.status} ${await response.text()}`);
  return ((await response.json()) as { accessToken: string }).accessToken;
}

async function prepareContext(needsAuth: boolean): Promise<ScenarioContext> {
  if (!needsAuth) return { dataset: createDataset(), customers: [], adminToken: '' };
  const customers = await Promise.all(
    Array.from({ length: customerCount }, async (_, index) => ({
      id: FIRST_CUSTOMER_ID + index,
      token: await login(customerEmail(index + 1), SEED_PASSWORDS.customer),
    })),
  );
  return { dataset: createDataset(), customers, adminToken: await login('admin@example.com', SEED_PASSWORDS.admin) };
}

function startWorker(config: WorkerConfig): { worker: Worker; ready: Promise<void>; result: Promise<WorkerResult> } {
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { workerData: config });
  let markReady!: () => void;
  const ready = new Promise<void>((resolve) => (markReady = resolve));
  const result = new Promise<WorkerResult>((resolve, reject) => {
    worker.on('message', (message: WorkerToMain) => {
      if (message.type === 'ready') markReady();
      else if (message.type === 'result') resolve(message.result);
      else reject(new Error(`worker ${config.workerIndex}: ${message.message}`));
    });
    worker.on('error', reject);
    worker.on('exit', (code) => code !== 0 && reject(new Error(`worker ${config.workerIndex} exited with ${code}`)));
  });
  return { worker, ready, result };
}

async function main(): Promise<void> {
  let scenario: BuiltScenario;
  if (values.path !== undefined) {
    const request = { endpoint: 0, method: 'GET' as const, path: values.path, headers: {}, expectedStatus: 200 };
    scenario = { name: `path:${values.path}`, description: 'single fixed GET path', endpoints: [`GET ${values.path}`], requests: [request] };
  } else {
    const definition = SCENARIOS[values.scenario];
    if (definition === undefined) throw new Error(`Unknown scenario "${values.scenario}". Known: ${Object.keys(SCENARIOS).join(', ')}`);
    scenario = buildScenario(values.scenario, await prepareContext(definition.needsAuth), seed);
  }
  const warmupMs = warmupSeconds * 1_000;
  const durationMs = durationSeconds * 1_000;

  const workers = Array.from({ length: workerCount }, (_, workerIndex) => {
    const base = Math.floor(connections / workerCount);
    const extra = workerIndex < connections % workerCount ? 1 : 0;
    const firstConnection = workerIndex * base + Math.min(workerIndex, connections % workerCount);
    const workerConnections = base + extra;
    return startWorker({
      workerIndex,
      target,
      requests: scenario.requests,
      endpoints: scenario.endpoints,
      connections: workerConnections,
      firstConnection,
      ratePerSecond: rate === null ? null : (rate * workerConnections) / connections,
      scheduleOffset: workerIndex / workerCount,
      warmupMs,
      durationMs,
      timeoutMs: timeoutSeconds * 1_000,
    });
  });
  await Promise.all(workers.map((worker) => worker.ready));

  const startAt = Date.now() + 250;
  for (const { worker } of workers) worker.postMessage({ type: 'start', startAtEpochMs: startAt });

  let cpuAtMeasure = process.cpuUsage();
  let wallAtMeasure = performance.now();
  let cpuSeconds = 0;
  let wallSeconds = 0;
  setTimeout(() => emit({ event: 'phase', phase: 'warmup' }), startAt - Date.now());
  setTimeout(() => {
    cpuAtMeasure = process.cpuUsage();
    wallAtMeasure = performance.now();
    emit({ event: 'phase', phase: 'measure' });
  }, startAt + warmupMs - Date.now());
  setTimeout(() => {
    const cpu = process.cpuUsage(cpuAtMeasure);
    cpuSeconds = (cpu.user + cpu.system) / 1e6;
    wallSeconds = (performance.now() - wallAtMeasure) / 1_000;
    emit({ event: 'phase', phase: 'end' });
  }, startAt + warmupMs + durationMs - Date.now());

  const results = await Promise.all(workers.map((worker) => worker.result));
  await Promise.all(workers.map(({ worker }) => worker.terminate()));
  emit({ event: 'phase', phase: 'done' });

  const latency = mergeEncoded(results.map((result) => result.measured.histogram));
  const service = mergeEncoded(results.map((result) => result.measured.serviceHistogram));
  const scheduleLag = mergeEncoded(results.map((result) => result.measured.scheduleLagHistogram));
  const connectionWait = mergeEncoded(results.map((result) => result.measured.connectionWaitHistogram));
  const requests = results.reduce((sum, result) => sum + result.measured.count, 0);
  const errors = results.reduce((sum, result) => sum + result.measured.errors, 0);
  const bytes = results.reduce((sum, result) => sum + result.measured.bytes, 0);
  const errorKinds: Record<string, number> = {};
  for (const result of results) {
    for (const [kind, count] of Object.entries(result.measured.errorKinds)) errorKinds[kind] = (errorKinds[kind] ?? 0) + count;
  }

  const endpoints = scenario.endpoints.map((endpoint, index) => {
    const parts = results.map((result) => result.endpoints[index]).filter((part) => part !== undefined);
    const count = parts.reduce((sum, part) => sum + part.count, 0);
    const statuses: Record<string, number> = {};
    for (const part of parts) {
      for (const [status, value] of Object.entries(part.statuses)) statuses[status] = (statuses[status] ?? 0) + value;
    }
    const histogram = mergeEncoded(parts.map((part) => part.histogram));
    const endpointErrors = parts.reduce((sum, part) => sum + part.errors, 0);
    return {
      endpoint,
      count,
      share: requests === 0 ? 0 : count / requests,
      throughput: count / durationSeconds,
      errors: endpointErrors,
      errorRate: count === 0 ? 0 : endpointErrors / count,
      statuses,
      bytesPerResponse: count === 0 ? 0 : parts.reduce((sum, part) => sum + part.bytes, 0) / count,
      latencyMs: summarize(histogram),
      histogram: encodeHistogram(histogram),
    };
  });

  const seconds = results[0]?.perSecond.length ?? 0;
  const perSecond = Array.from({ length: seconds }, (_, second) => {
    const buckets = results.map((result) => result.perSecond[second]).filter((bucket) => bucket !== undefined);
    const histogram = mergeEncoded(
      buckets.map((bucket) => bucket.histogram),
      2,
    );
    const summary = summarize(histogram);
    return {
      second,
      phase: second < warmupSeconds ? 'warmup' : 'measure',
      count: buckets.reduce((sum, bucket) => sum + bucket.count, 0),
      errors: buckets.reduce((sum, bucket) => sum + bucket.errors, 0),
      p50Ms: summary.p50,
      p99Ms: summary.p99,
    };
  });

  const elus = results.map((result) => result.eventLoopUtilization);
  const output = {
    schema: 'nbb.loadgen.v1',
    tool: { name: 'nbb-loadgen', node: process.version, cpus: cpus().length },
    config: {
      target,
      scenario: scenario.name,
      scenarioDescription: scenario.description,
      model: rate === null ? 'closed' : 'open',
      connections,
      workers: workerCount,
      warmupSeconds,
      durationSeconds,
      ratePerSecond: rate,
      timeoutSeconds,
      seed,
      poolSize: POOL_SIZE,
      customers: customerCount,
    },
    startedAt: new Date(startAt).toISOString(),
    totals: {
      requests,
      errors,
      errorRate: requests === 0 ? 0 : errors / requests,
      /** Requests *started* in the window ÷ window (all of them are awaited and included in latency stats). */
      throughput: requests / durationSeconds,
      /** Responses *completed* in the window ÷ window; differs from throughput only by in-flight edge effects. */
      completedThroughput: results.reduce((sum, result) => sum + result.completedInWindow, 0) / durationSeconds,
      bytes,
      bytesPerResponse: requests === 0 ? 0 : bytes / requests,
      warmupRequests: results.reduce((sum, result) => sum + result.warmup.count, 0),
      warmupErrors: results.reduce((sum, result) => sum + result.warmup.errors, 0),
      unfinished: results.reduce((sum, result) => sum + result.unfinished, 0),
      maxBacklog: Math.max(...results.map((result) => result.maxBacklog)),
    },
    latencyMs: summarize(latency),
    serviceTimeMs: summarize(service),
    scheduleLagMs: summarize(scheduleLag),
    /** Requests that waited for a free connection (all connections busy): share and wait time. */
    connectionWait: { share: requests === 0 ? 0 : connectionWait.totalCount / requests, waitMs: summarize(connectionWait) },
    errorKinds,
    endpoints,
    perSecond,
    generator: {
      cpuSeconds,
      wallSeconds,
      cpuCores: wallSeconds === 0 ? 0 : cpuSeconds / wallSeconds,
      maxEventLoopUtilization: Math.max(...elus),
      meanEventLoopUtilization: elus.reduce((sum, value) => sum + value, 0) / elus.length,
    },
    histograms: { latency: encodeHistogram(latency), service: encodeHistogram(service) },
  };

  const serialized = JSON.stringify(output);
  if (values.out !== undefined) writeFileSync(values.out, serialized);
  else process.stdout.write(`${serialized}\n`);
}

main().catch((error: unknown) => {
  emit({ event: 'fatal', message: String((error as Error)?.stack ?? error) });
  process.exit(1);
});
