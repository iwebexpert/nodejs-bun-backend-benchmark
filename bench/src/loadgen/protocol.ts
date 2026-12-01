/** Messages and data shapes exchanged between the load generator main thread and its workers. */

export interface WireRequest {
  endpoint: number;
  method: 'GET' | 'POST';
  path: string;
  headers: Record<string, string>;
  body?: string;
  expectedStatus: number;
}

export interface WorkerConfig {
  workerIndex: number;
  target: string;
  requests: WireRequest[];
  endpoints: string[];
  connections: number;
  /** Global index of this worker's first connection (spreads start offsets in the request pool). */
  firstConnection: number;
  /** Open model: requests per second for this worker; null = closed model (one in-flight request per connection). */
  ratePerSecond: number | null;
  /** Open model: fraction of one interval by which this worker's schedule is shifted (0..1). */
  scheduleOffset: number;
  warmupMs: number;
  durationMs: number;
  timeoutMs: number;
}

export interface EndpointResult {
  endpoint: string;
  count: number;
  errors: number;
  bytes: number;
  statuses: Record<string, number>;
  histogram: string;
}

export interface SecondResult {
  count: number;
  errors: number;
  histogram: string;
}

export interface WorkerResult {
  workerIndex: number;
  warmup: { count: number; errors: number };
  completedInWindow: number;
  measured: {
    count: number;
    errors: number;
    bytes: number;
    /** Latency from intended start (open model) or from send (closed model), µs. */
    histogram: string;
    /** Pure service time (send → last byte), µs. Equals `histogram` in the closed model. */
    serviceHistogram: string;
    /** Intended → actual send time for requests that found an idle connection, µs (generator precision). */
    scheduleLagHistogram: string;
    /** Intended → actual send time for requests that waited for a free connection, µs (client-side queueing). */
    connectionWaitHistogram: string;
    errorKinds: Record<string, number>;
  };
  endpoints: EndpointResult[];
  perSecond: SecondResult[];
  eventLoopUtilization: number;
  maxBacklog: number;
  unfinished: number;
}

export type MainToWorker = { type: 'start'; startAtEpochMs: number };
export type WorkerToMain = { type: 'ready' } | { type: 'result'; result: WorkerResult } | { type: 'error'; message: string };
