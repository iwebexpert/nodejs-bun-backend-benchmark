import { performance } from 'node:perf_hooks';
import { parentPort, workerData } from 'node:worker_threads';
import { createRandom } from '@nbb/shared';
import { Client } from 'undici';
import { createHistogram, encodeHistogram, type Histogram } from './histogram.ts';
import type { MainToWorker, WireRequest, WorkerConfig, WorkerResult, WorkerToMain } from './protocol.ts';

const config = workerData as WorkerConfig;
if (parentPort === null) throw new Error('loadgen worker must run in a worker thread');
const port = parentPort;
const post = (message: WorkerToMain): void => port.postMessage(message);

/** Requests intended before the end but not started within this grace period are abandoned (overload). */
const DRAIN_LIMIT_MS = 10_000;
const MAX_BODY_BYTES = 16 * 1024 * 1024;

interface EndpointStats {
  count: number;
  errors: number;
  bytes: number;
  statuses: Record<string, number>;
  histogram: Histogram;
}

const endpointStats: EndpointStats[] = config.endpoints.map(() => ({
  count: 0,
  errors: 0,
  bytes: 0,
  statuses: {},
  histogram: createHistogram(),
}));
const latency = createHistogram();
const service = createHistogram();
/** Open model: intended → actual send for requests that found an idle connection (generator precision). */
const scheduleLag = createHistogram();
/** Open model: intended → actual send for requests that had to wait for a free connection (client-side queueing). */
const connectionWait = createHistogram();
const totalSeconds = Math.ceil((config.warmupMs + config.durationMs) / 1_000);
const perSecond = Array.from({ length: totalSeconds }, () => ({ count: 0, errors: 0, histogram: createHistogram(2) }));
const errorKinds: Record<string, number> = {};
let warmupCount = 0;
let warmupErrors = 0;
let measuredCount = 0;
let measuredErrors = 0;
let measuredBytes = 0;
/** Responses completed inside the measurement window, regardless of when they started. */
let completedInWindow = 0;
let maxBacklog = 0;
let unfinished = 0;

let startPerf = 0;
let measureStartPerf = 0;
let endPerf = 0;

const clients = Array.from(
  { length: config.connections },
  () =>
    new Client(config.target, {
      pipelining: 1,
      keepAliveTimeout: 120_000,
      keepAliveMaxTimeout: 600_000,
      headersTimeout: config.timeoutMs,
      bodyTimeout: config.timeoutMs,
      connectTimeout: 10_000,
    }),
);

function classify(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  if (code === 'UND_ERR_HEADERS_TIMEOUT' || code === 'UND_ERR_BODY_TIMEOUT' || code === 'UND_ERR_CONNECT_TIMEOUT') {
    return 'timeout';
  }
  if (code === 'ECONNRESET' || code === 'ECONNREFUSED' || code === 'EPIPE' || code === 'UND_ERR_SOCKET') return 'network';
  return `other:${typeof code === 'string' ? code : (error as Error)?.name ?? 'unknown'}`;
}

function record(
  request: WireRequest,
  intendedAt: number,
  sentAt: number,
  doneAt: number,
  status: number,
  bytes: number,
  failure: string | null,
  waitedForConnection: boolean,
): void {
  const latencyUs = Math.max(1, Math.round((doneAt - intendedAt) * 1_000));
  if (doneAt >= measureStartPerf && doneAt < endPerf) completedInWindow++;
  const isError = failure !== null || status !== request.expectedStatus;
  const bucket = perSecond[Math.floor((intendedAt - startPerf) / 1_000)];
  if (bucket !== undefined) {
    bucket.count++;
    if (isError) bucket.errors++;
    bucket.histogram.recordValue(latencyUs);
  }
  if (intendedAt < measureStartPerf) {
    warmupCount++;
    if (isError) warmupErrors++;
    return;
  }
  measuredCount++;
  measuredBytes += bytes;
  latency.recordValue(latencyUs);
  service.recordValue(Math.max(1, Math.round((doneAt - sentAt) * 1_000)));
  const dispatchUs = Math.max(1, Math.round((sentAt - intendedAt) * 1_000));
  if (waitedForConnection) connectionWait.recordValue(dispatchUs);
  else scheduleLag.recordValue(dispatchUs);
  const stats = endpointStats[request.endpoint];
  if (stats === undefined) throw new Error(`unknown endpoint index ${request.endpoint}`);
  stats.count++;
  stats.bytes += bytes;
  stats.histogram.recordValue(latencyUs);
  const statusKey = failure ?? String(status);
  stats.statuses[statusKey] = (stats.statuses[statusKey] ?? 0) + 1;
  if (isError) {
    measuredErrors++;
    stats.errors++;
    const kind = failure ?? `unexpected_status_${status}`;
    errorKinds[kind] = (errorKinds[kind] ?? 0) + 1;
  }
}

async function send(client: Client, request: WireRequest, intendedAt: number, waitedForConnection = false): Promise<void> {
  const sentAt = performance.now();
  try {
    const response = await client.request({
      path: request.path,
      method: request.method,
      headers: request.headers,
      body: request.body,
    });
    const contentLength = response.headers['content-length'];
    let bytes = 0;
    if (typeof contentLength === 'string') {
      bytes = Number(contentLength);
      await response.body.dump({ limit: MAX_BODY_BYTES });
    } else {
      for await (const chunk of response.body) bytes += (chunk as Buffer).length;
    }
    record(request, intendedAt, sentAt, performance.now(), response.statusCode, bytes, null, waitedForConnection);
  } catch (error) {
    record(request, intendedAt, sentAt, performance.now(), 0, 0, classify(error), waitedForConnection);
  }
}

const poolSize = config.requests.length;

/**
 * Every connection walks the pool in its own deterministic permutation. A shared order with
 * fixed offsets would keep connections in lock-step, so the same request types would always be
 * queued together at the server and per-endpoint latencies would be biased by their neighbours.
 */
function permutation(seed: number): Uint32Array {
  const order = new Uint32Array(poolSize);
  for (let index = 0; index < poolSize; index++) order[index] = index;
  const random = createRandom(seed);
  for (let index = poolSize - 1; index > 0; index--) {
    const swap = random.int(0, index);
    const value = order[index] as number;
    order[index] = order[swap] as number;
    order[swap] = value;
  }
  return order;
}

class RequestSequence {
  readonly #order: Uint32Array;
  #position = 0;
  constructor(connection: number) {
    this.#order = permutation(0x9e37 + connection * 7_919);
  }
  next(): WireRequest {
    const request = config.requests[this.#order[this.#position] as number];
    this.#position = (this.#position + 1) % poolSize;
    if (request === undefined) throw new Error('request pool index out of range');
    return request;
  }
}

/** Closed model: every connection keeps exactly one request in flight. */
async function closedLoop(client: Client, connection: number): Promise<void> {
  const sequence = new RequestSequence(connection);
  for (;;) {
    const now = performance.now();
    if (now >= endPerf) return;
    await send(client, sequence.next(), now);
  }
}

/**
 * Open model: requests are scheduled at a constant rate independent of responses.
 * Latency is measured from the *intended* start time, which corrects coordinated omission.
 */
function openLoop(ratePerSecond: number): Promise<void> {
  return new Promise((resolve) => {
    const interval = 1_000 / ratePerSecond;
    const backlog: number[] = [];
    /** Tick in which each backlog entry became due; dispatch in a later tick means it waited for a connection. */
    const dueTick: number[] = [];
    let tickId = 0;
    let head = 0;
    const idle = clients.map((_, index) => index);
    let inFlight = 0;
    // Workers interleave their schedules instead of firing in phase.
    let nextIntended = startPerf + config.scheduleOffset * interval;
    let schedulingDone = false;
    const sequence = new RequestSequence(config.firstConnection);

    const finishIfDone = (): void => {
      if (schedulingDone && inFlight === 0 && head >= backlog.length) resolve();
    };
    const dispatch = (): void => {
      if (performance.now() > endPerf + DRAIN_LIMIT_MS && head < backlog.length) {
        unfinished += backlog.length - head;
        head = backlog.length;
      }
      while (head < backlog.length && idle.length > 0) {
        const waited = dueTick[head] !== tickId;
        const intendedAt = backlog[head++] as number;
        const connection = idle.pop() as number;
        inFlight++;
        void send(clients[connection] as Client, sequence.next(), intendedAt, waited).then(() => {
          inFlight--;
          idle.push(connection);
          dispatch();
          finishIfDone();
        });
      }
      maxBacklog = Math.max(maxBacklog, backlog.length - head);
      if (head > 50_000) {
        backlog.splice(0, head);
        dueTick.splice(0, head);
        head = 0;
      }
    };
    const tick = (): void => {
      tickId++;
      const now = performance.now();
      while (nextIntended <= now && nextIntended < endPerf) {
        backlog.push(nextIntended);
        dueTick.push(tickId);
        nextIntended += interval;
      }
      dispatch();
      // Responses completing between ticks dispatch backlog entries outside a tick: mark the tick as over.
      tickId++;
      if (nextIntended < endPerf) {
        // Timers have ~1 ms granularity: sleep while far away, then spin on setImmediate
        // (which still services socket I/O every iteration) for sub-millisecond dispatch precision.
        const wait = nextIntended - performance.now();
        if (wait > 2) setTimeout(tick, wait - 1.5);
        else setImmediate(tick);
      } else {
        schedulingDone = true;
        const drainTimer = setInterval(() => {
          dispatch();
          finishIfDone();
          if (schedulingDone && inFlight === 0 && head >= backlog.length) clearInterval(drainTimer);
        }, 100);
        finishIfDone();
      }
    };
    tick();
  });
}

async function run(): Promise<void> {
  let eluStart = performance.eventLoopUtilization();
  setTimeout(() => {
    eluStart = performance.eventLoopUtilization();
  }, Math.max(0, measureStartPerf - performance.now()));

  if (config.ratePerSecond === null) {
    await Promise.all(clients.map((client, offset) => closedLoop(client, config.firstConnection + offset)));
  } else {
    await openLoop(config.ratePerSecond);
  }
  const elu = performance.eventLoopUtilization(eluStart).utilization;
  await Promise.all(clients.map((client) => client.destroy()));

  const result: WorkerResult = {
    workerIndex: config.workerIndex,
    warmup: { count: warmupCount, errors: warmupErrors },
    completedInWindow,
    measured: {
      count: measuredCount,
      errors: measuredErrors,
      bytes: measuredBytes,
      histogram: encodeHistogram(latency),
      serviceHistogram: encodeHistogram(service),
      scheduleLagHistogram: encodeHistogram(scheduleLag),
      connectionWaitHistogram: encodeHistogram(connectionWait),
      errorKinds,
    },
    endpoints: endpointStats.map((stats, index) => ({
      endpoint: config.endpoints[index] ?? String(index),
      count: stats.count,
      errors: stats.errors,
      bytes: stats.bytes,
      statuses: stats.statuses,
      histogram: encodeHistogram(stats.histogram),
    })),
    perSecond: perSecond.map((bucket) => ({
      count: bucket.count,
      errors: bucket.errors,
      histogram: encodeHistogram(bucket.histogram),
    })),
    eventLoopUtilization: elu,
    maxBacklog,
    unfinished,
  };
  post({ type: 'result', result });
}

port.on('message', (message: MainToWorker) => {
  if (message.type !== 'start') return;
  // Align this worker's monotonic clock with the shared wall-clock start time.
  const epochOffset = Date.now() - performance.now();
  startPerf = message.startAtEpochMs - epochOffset;
  measureStartPerf = startPerf + config.warmupMs;
  endPerf = measureStartPerf + config.durationMs;
  setTimeout(
    () => {
      run().catch((error: unknown) => post({ type: 'error', message: String((error as Error)?.stack ?? error) }));
    },
    Math.max(0, startPerf - performance.now()),
  );
});

post({ type: 'ready' });
