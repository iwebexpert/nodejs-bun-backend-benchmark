import type { ChildProcess } from 'node:child_process';
import { createServer as createNetServer } from 'node:net';
import { join } from 'node:path';
import {
  BACKENDS,
  CONTAINER_PORT,
  DOCKER_HOST_PORT,
  DOCKER_NETWORK,
  NATIVE_PORT,
  ROOT,
  RUNTIMES,
  LOADGEN_CONTAINER,
  SERVER_CONTAINER,
  serverImage,
  type Plan,
  type TargetRef,
} from './config.ts';
import { cleanEnv, onLines, run, spawnProcess, tryRun, waitForExit, waitForHealthy } from './proc.ts';

/** One server resource sample. CPU is cumulative user+system time of the server process (all threads). */
export interface ResourceSample {
  at: number;
  rssBytes: number;
  cpuSeconds: number;
  /** Linux only: kernel-tracked peak RSS (VmHWM). */
  peakRssBytes?: number;
}

export interface ReadyLine {
  event: 'ready';
  framework: string;
  runtime: string;
  startupMs: number;
}

export interface StartedServer {
  /** URL the load generator uses (host loopback natively, container DNS name in Docker). */
  loadgenUrl: string;
  /** URL reachable from the harness on the host. */
  hostUrl: string;
  /** Wall time from spawn (native) or `docker start` (Docker) until the first 200 on /health. */
  startupWallMs: number;
  ready: ReadyLine | null;
  sample(): Promise<ResourceSample>;
  stop(): Promise<{ exitCode: number | null; output: string }>;
}

function parseReady(line: string): ReadyLine | null {
  try {
    const value = JSON.parse(line) as Partial<ReadyLine>;
    return value.event === 'ready' ? (value as ReadyLine) : null;
  } catch {
    return null;
  }
}

/** macOS/Linux `ps -o time` → seconds ("[[dd-]hh:]mm:ss.cc"). */
function parsePsTime(value: string): number {
  let days = 0;
  let rest = value.trim();
  const dash = rest.indexOf('-');
  if (dash !== -1) {
    days = Number(rest.slice(0, dash));
    rest = rest.slice(dash + 1);
  }
  const parts = rest.split(':').map(Number);
  let seconds = 0;
  for (const part of parts) seconds = seconds * 60 + part;
  return days * 86_400 + seconds;
}

/** Linux only: optional CPU pinning of native processes with taskset (macOS has no affinity API). */
export function pinned(command: string, args: string[], cpus: string | undefined): [string, string[]] {
  return process.platform === 'linux' && cpus !== undefined ? ['taskset', ['-c', cpus, command, ...args]] : [command, args];
}

async function sampleNative(pid: number): Promise<ResourceSample> {
  const before = Date.now();
  if (process.platform === 'linux') {
    // procps `ps -o time` has 1 s resolution on Linux; /proc gives clock ticks.
    const { readFile } = await import('node:fs/promises');
    const text = `${await readFile(`/proc/${pid}/stat`, 'utf8')}\n${await readFile(`/proc/${pid}/status`, 'utf8')}`;
    return { at: (before + Date.now()) / 2, ...parseProc(text) };
  }
  const [rss, time] = (await run('ps', ['-o', 'rss=,time=', '-p', String(pid)])).trim().split(/\s+/);
  return { at: (before + Date.now()) / 2, rssBytes: Number(rss) * 1_024, cpuSeconds: parsePsTime(time ?? '0') };
}

/**
 * Fails if anything still listens on the port. Several runtimes/frameworks enable SO_REUSEPORT
 * (e.g. Bun, Elysia), so a leftover server could silently share the port with the next target.
 */
export function assertPortFree(port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const probe = createNetServer();
    probe.once('error', () => reject(new Error(`port ${port} is still in use (leftover server?)`)));
    probe.listen({ port, host: '127.0.0.1', exclusive: true }, () => probe.close(() => resolve()));
  });
}

export async function startNative(target: TargetRef, plan: Plan): Promise<StartedServer> {
  const backend = BACKENDS[target.backend];
  const command = RUNTIMES[target.runtime].nativeCommand;
  if (backend === undefined || command === null) throw new Error(`cannot start ${target.backend} natively on ${target.runtime}`);
  await assertPortFree(NATIVE_PORT);
  const url = `http://127.0.0.1:${NATIVE_PORT}`;
  const startedAt = performance.now();
  const [executable, args] = pinned(command, [backend.entry], plan.native?.serverCpus);
  const child = spawnProcess(executable, args, {
    cwd: join(ROOT, backend.dir),
    env: cleanEnv({ PORT: String(NATIVE_PORT), HOST: '127.0.0.1', NODE_ENV: 'production' }),
  });
  const output: string[] = [];
  activeNativeServer = child;
  let ready: ReadyLine | null = null;
  onLines(child.stdout, (line) => {
    ready ??= parseReady(line);
    if (output.length < 200) output.push(line);
  });
  onLines(child.stderr, (line) => output.length < 200 && output.push(`[stderr] ${line}`));
  const exited = new Promise<never>((_, reject) =>
    child.once('exit', (code) => reject(new Error(`server exited early (${code}): ${output.join('\n')}`))),
  );
  const startupWallMs = await Promise.race([waitForHealthy(`${url}/health`, startedAt), exited]);
  exited.catch(() => undefined);
  const pid = child.pid;
  if (pid === undefined) throw new Error('server has no pid');

  return {
    loadgenUrl: url,
    hostUrl: url,
    startupWallMs,
    get ready() {
      return ready;
    },
    sample: () => sampleNative(pid),
    async stop() {
      if (activeNativeServer === child) activeNativeServer = null;
      child.kill('SIGTERM');
      const exitCode = await waitForExit(child, 5_000);
      return { exitCode, output: output.join('\n') };
    },
  };
}

const CLOCK_TICKS = 100;

function parseProc(text: string): Omit<ResourceSample, 'at'> {
  const newline = text.indexOf('\n');
  const stat = text.slice(0, newline);
  const status = text.slice(newline + 1);
  const fields = stat.slice(stat.lastIndexOf(')') + 2).split(' ');
  const cpuTicks = Number(fields[11]) + Number(fields[12]);
  const kb = (name: string): number => Number(new RegExp(`^${name}:\\s+(\\d+) kB`, 'm').exec(status)?.[1] ?? Number.NaN);
  return { cpuSeconds: cpuTicks / CLOCK_TICKS, rssBytes: kb('VmRSS') * 1_024, peakRssBytes: kb('VmHWM') * 1_024 };
}

export async function ensureDockerNetwork(): Promise<void> {
  if ((await tryRun('docker', ['network', 'inspect', DOCKER_NETWORK])) === null) {
    await run('docker', ['network', 'create', DOCKER_NETWORK]);
  }
}

export async function removeContainer(name: string): Promise<void> {
  await tryRun('docker', ['rm', '-f', name]);
}

export async function startDocker(target: TargetRef, plan: Plan): Promise<StartedServer> {
  await removeContainer(SERVER_CONTAINER);
  await run('docker', [
    'create',
    '--name', SERVER_CONTAINER,
    '--network', DOCKER_NETWORK,
    '--cpuset-cpus', plan.docker.serverCpus,
    '--memory', plan.docker.serverMemory,
    '--memory-swap', plan.docker.serverMemory,
    '-p', `127.0.0.1:${DOCKER_HOST_PORT}:${CONTAINER_PORT}`,
    '-e', `PORT=${CONTAINER_PORT}`,
    serverImage(target.backend, target.runtime),
  ]);
  const hostUrl = `http://127.0.0.1:${DOCKER_HOST_PORT}`;
  const startedAt = performance.now();
  await run('docker', ['start', SERVER_CONTAINER]);
  const startupWallMs = await waitForHealthy(`${hostUrl}/health`, startedAt, 60_000);
  const logs = await run('docker', ['logs', SERVER_CONTAINER]);
  const ready = logs.split('\n').map(parseReady).find((line) => line !== null) ?? null;

  return {
    loadgenUrl: `http://${SERVER_CONTAINER}:${CONTAINER_PORT}`,
    hostUrl,
    startupWallMs,
    ready,
    async sample() {
      const before = Date.now();
      const text = await run('docker', ['exec', SERVER_CONTAINER, 'cat', '/proc/1/stat', '/proc/1/status']);
      return { at: (before + Date.now()) / 2, ...parseProc(text) };
    },
    async stop() {
      await tryRun('docker', ['stop', '-t', '5', SERVER_CONTAINER]);
      const exitCode = Number(await tryRun('docker', ['inspect', '-f', '{{.State.ExitCode}}', SERVER_CONTAINER]));
      const output = (await tryRun('docker', ['logs', SERVER_CONTAINER])) ?? '';
      await removeContainer(SERVER_CONTAINER);
      return { exitCode: Number.isNaN(exitCode) ? null : exitCode, output };
    },
  };
}

let activeNativeServer: ChildProcess | null = null;

/** Emergency cleanup (signal handler, retries): removes only resources owned by the benchmark. */
export async function cleanupOwnedResources(): Promise<void> {
  activeNativeServer?.kill('SIGKILL');
  activeNativeServer = null;
  await removeContainer(SERVER_CONTAINER);
  await removeContainer(LOADGEN_CONTAINER);
}

export function startServer(target: TargetRef, plan: Plan): Promise<StartedServer> {
  return target.env === 'native' ? startNative(target, plan) : startDocker(target, plan);
}
