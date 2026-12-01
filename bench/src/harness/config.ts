import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export const DOCKER_NETWORK = 'nbb-bench';
export const LOADGEN_IMAGE = 'nbb/loadgen:local';
export const SERVER_CONTAINER = 'nbb-server';
export const LOADGEN_CONTAINER = 'nbb-loadgen';
export const NATIVE_PORT = 39_090;
export const DOCKER_HOST_PORT = 39_080;
export const CONTAINER_PORT = 3_000;

export type RuntimeId = 'node24' | 'node26' | 'bun';
export type EnvironmentId = 'native' | 'docker';

export interface RuntimeSpec {
  label: string;
  /** Exact version that native and Docker configurations must both report. */
  version: string;
  dockerImage: string;
  dockerTarget: string;
  /** Native executable, or null when the runtime is Docker-only by policy. */
  nativeCommand: string | null;
}

/** Pinned runtimes. Docker images use the same Debian 13 (trixie) base. */
export const RUNTIMES: Record<RuntimeId, RuntimeSpec> = {
  node24: {
    label: 'Node.js 24',
    version: '24.22.3',
    dockerImage: 'node:24.22.3-trixie-slim',
    dockerTarget: 'node24',
    nativeCommand: 'node',
  },
  node26: {
    label: 'Node.js 26',
    version: '26.13.1',
    dockerImage: 'node:26.13.1-trixie-slim',
    dockerTarget: 'node26',
    nativeCommand: null,
  },
  bun: {
    label: 'Bun',
    version: '1.4.5',
    dockerImage: 'oven/bun:1.4.5-slim',
    dockerTarget: 'bun',
    nativeCommand: 'bun',
  },
};

export interface BackendSpec {
  /** Workspace directory, also the pnpm package name. */
  dir: string;
  framework: string;
  /** Compiled entry relative to the backend directory (identical for every runtime). */
  entry: string;
  /** Runtimes verified to pass the contract in Docker (the primary environment). */
  docker: RuntimeId[];
  /** Runtimes included in the reduced native study (Node.js 26 is Docker-only by policy). */
  native: RuntimeId[];
  /** Why a runtime is not supported, for the documentation and plan validation messages. */
  unsupported?: Partial<Record<RuntimeId, string>>;
}

const ALL: RuntimeId[] = ['node24', 'node26', 'bun'];
const NODE_ONLY: RuntimeId[] = ['node24', 'node26'];
/** Native study (secondary): Node.js 24 and Bun on the host; Node.js 26 is Docker-only by policy. */
const NATIVE: RuntimeId[] = ['node24', 'bun'];
const UWS_ON_BUN = 'uWebSockets.js is a V8 native addon; Bun cannot load it';

/** Registry of implementations. Compatibility lists are verified experimentally (see docs/backends.md). */
export const BACKENDS: Record<string, BackendSpec> = {
  'node-http': { dir: 'backend-node-http', framework: 'node:http', entry: 'dist/server.js', docker: ALL, native: NATIVE },
  'bun-serve': {
    dir: 'backend-bun-serve', framework: 'Bun.serve', entry: 'dist/server.js', docker: ['bun'], native: ['bun'],
    unsupported: { node24: 'Bun.serve is a Bun API', node26: 'Bun.serve is a Bun API' },
  },
  express: { dir: 'backend-express', framework: 'Express', entry: 'dist/server.js', docker: ALL, native: NATIVE },
  fastify: { dir: 'backend-fastify', framework: 'Fastify', entry: 'dist/server.js', docker: ALL, native: NATIVE },
  hono: { dir: 'backend-hono', framework: 'Hono', entry: 'dist/server.js', docker: ALL, native: NATIVE },
  elysia: { dir: 'backend-elysia', framework: 'Elysia', entry: 'dist/server.js', docker: ALL, native: [] },
  h3: { dir: 'backend-h3', framework: 'h3', entry: 'dist/server.js', docker: ALL, native: [] },
  'nestjs-express': {
    dir: 'backend-nestjs-express', framework: 'NestJS + Express adapter',
    entry: 'dist/backend-nestjs-express/src/main.js', docker: ALL, native: NATIVE,
  },
  'nestjs-fastify': {
    dir: 'backend-nestjs-fastify', framework: 'NestJS + Fastify adapter',
    entry: 'dist/backend-nestjs-fastify/src/main.js', docker: ALL, native: NATIVE,
  },
  'nestjs-node': {
    dir: 'backend-nestjs-node', framework: 'NestJS + NodeAdapter',
    entry: 'dist/backend-nestjs-node/src/main.js', docker: ALL, native: NATIVE,
  },
  'ultimate-express': {
    dir: 'backend-ultimate-express', framework: 'ultimate-express', entry: 'dist/server.js', docker: NODE_ONLY, native: [],
    unsupported: { bun: UWS_ON_BUN },
  },
  uwebsockets: {
    dir: 'backend-uwebsockets', framework: 'uWebSockets.js', entry: 'dist/server.js', docker: NODE_ONLY, native: [],
    unsupported: { bun: UWS_ON_BUN },
  },
};

/** Target selectors usable in plans instead of explicit lists. */
export function expandTargets(selector: string): TargetRef[] {
  const entries = Object.entries(BACKENDS);
  if (selector === 'all-docker') {
    return entries.flatMap(([backend, spec]) => spec.docker.map((runtime) => ({ backend, runtime, env: 'docker' as const })));
  }
  if (selector === 'native-study') {
    return entries.flatMap(([backend, spec]) => spec.native.map((runtime) => ({ backend, runtime, env: 'native' as const })));
  }
  if (selector === 'native-all') {
    // Linux hosts: every Docker-supported backend × runtime that may run natively (Node.js 26 is Docker-only
    // by policy) — 21 targets. macOS uses the reduced `native-study` set because of its loopback ceiling.
    return entries.flatMap(([backend, spec]) =>
      spec.docker.filter((runtime) => RUNTIMES[runtime].nativeCommand !== null).map((runtime) => ({ backend, runtime, env: 'native' as const })),
    );
  }
  throw new Error(`unknown target selector "${selector}" (use all-docker | native-study | native-all or an explicit list)`);
}

export interface TargetRef {
  backend: string;
  runtime: RuntimeId;
  env: EnvironmentId;
}

export const targetId = (target: TargetRef): string => `${target.backend}@${target.runtime}-${target.env}`;
export const serverImage = (backend: string, runtime: RuntimeId): string => `nbb/${backend}:${runtime}`;

export interface ScenarioRun {
  /** Unique key in results, e.g. "mixed-closed-c64". */
  key: string;
  scenario: string;
  model: 'closed' | 'open';
  connections: number;
  warmup: number;
  duration: number;
  /** Open model only: absolute req/s ("5000") or share of the target's median closed throughput ("60%"). */
  rate?: string;
  /** Closed run whose median throughput is the base of a relative rate. */
  rateBase?: string;
  repetitions: number;
}

export interface PlanFile {
  name: string;
  description: string;
  /** Explicit targets and/or selectors expanded from BACKENDS ("all-docker", "native-study", "native-all"). */
  targets: (TargetRef | string)[];
  contractTests: boolean;
  coldStarts: number;
  idleSettleSeconds: number;
  postLoadSettleSeconds: number;
  loadgen: { workers: number; timeoutSeconds: number };
  docker: { serverCpus: string; loadgenCpus: string; serverMemory: string };
  /** Linux hosts only: taskset CPU lists for native server and load generator (ignored on macOS). */
  native?: { serverCpus?: string; loadgenCpus?: string };
  runs: ScenarioRun[];
  /**
   * Relative rates whose closed baseline was measured by another plan: directory (relative to --out) whose
   * runs/<target>/<rateBase>/rep-*.json provide the baseline (e.g. "../docker" for load curves).
   */
  rateBaseDir?: string;
  /** Supplementary runs: repetition numbers start after this offset (e.g. 3 → rep-4, rep-5). */
  repetitionOffset?: number;
  /** Randomise target order inside each repetition round (seeded) to spread drift across targets. */
  shuffleSeed: number;
}

/** A plan with target selectors expanded. */
export type Plan = Omit<PlanFile, 'targets'> & { targets: TargetRef[] };

export function loadPlan(path: string): Plan {
  const raw = JSON.parse(readFileSync(path, 'utf8')) as PlanFile;
  const targets = raw.targets.flatMap((item) => (typeof item === 'string' ? expandTargets(item) : [item]));
  const plan: Plan = { ...raw, targets };
  for (const target of plan.targets) {
    const backend = BACKENDS[target.backend];
    if (backend === undefined) throw new Error(`plan: unknown backend ${target.backend}`);
    const runtime = RUNTIMES[target.runtime];
    if (runtime === undefined) throw new Error(`plan: unknown runtime ${target.runtime}`);
    if (target.env === 'native' && runtime.nativeCommand === null) {
      throw new Error(`plan: ${targetId(target)} — ${runtime.label} is Docker-only by policy`);
    }
    const reason = backend.unsupported?.[target.runtime];
    if (reason !== undefined) throw new Error(`plan: ${targetId(target)} is not supported: ${reason}`);
  }
  const keys = new Set<string>();
  for (const run of plan.runs) {
    if (keys.has(run.key)) throw new Error(`plan: duplicate run key ${run.key}`);
    keys.add(run.key);
    if (run.model === 'open' && run.rate === undefined) throw new Error(`plan: open run ${run.key} needs a rate`);
    if (run.rate?.endsWith('%') && plan.rateBaseDir === undefined && !plan.runs.some((other) => other.key === run.rateBase && other.model === 'closed')) {
      throw new Error(`plan: ${run.key} has a relative rate but no closed rateBase`);
    }
  }
  return plan;
}
