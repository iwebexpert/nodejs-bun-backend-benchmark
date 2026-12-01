import { join } from 'node:path';
import { DOCKER_NETWORK, LOADGEN_CONTAINER, LOADGEN_IMAGE, ROOT, type EnvironmentId, type Plan } from './config.ts';
import { cleanEnv, onLines, spawnProcess, tryRun } from './proc.ts';
import { pinned } from './servers.ts';

export interface LoadgenOptions {
  env: EnvironmentId;
  targetUrl: string;
  scenario: string;
  connections: number;
  warmup: number;
  duration: number;
  rate: number | null;
  seed: number;
}

export type Phase = 'warmup' | 'measure' | 'end' | 'done';

/** Raw nbb-loadgen JSON (see bench/src/loadgen/cli.ts). */
export type LoadgenResult = Record<string, unknown> & {
  totals: { requests: number; errors: number; throughput: number; errorRate: number };
  config: { durationSeconds: number };
};

/**
 * Runs the load generator natively (host Node.js) or as a container on the benchmark network.
 * Calls onPhase as soon as each phase marker arrives so the caller can sample the server.
 */
export async function runLoadgen(
  options: LoadgenOptions,
  plan: Plan,
  onPhase: (phase: Phase) => void,
): Promise<LoadgenResult> {
  const args = [
    '--target', options.targetUrl,
    '--scenario', options.scenario,
    '--connections', String(options.connections),
    '--workers', String(plan.loadgen.workers),
    '--warmup', String(options.warmup),
    '--duration', String(options.duration),
    '--timeout', String(plan.loadgen.timeoutSeconds),
    '--seed', String(options.seed),
    ...(options.rate === null ? [] : ['--rate', String(Math.round(options.rate))]),
  ];
  if (options.env === 'docker') await tryRun('docker', ['rm', '-f', LOADGEN_CONTAINER]);
  const nativeCommand = pinned('node', [join(ROOT, 'bench/src/loadgen/cli.ts'), ...args], plan.native?.loadgenCpus);
  const child =
    options.env === 'native'
      ? spawnProcess(nativeCommand[0], nativeCommand[1], { cwd: ROOT, env: cleanEnv() })
      : spawnProcess(
          'docker',
          ['run', '--rm', '--name', LOADGEN_CONTAINER, '--network', DOCKER_NETWORK, '--cpuset-cpus', plan.docker.loadgenCpus, LOADGEN_IMAGE, ...args],
          { cwd: ROOT, env: process.env },
        );

  const stdout: Buffer[] = [];
  const stderr: string[] = [];
  child.stdout?.on('data', (chunk: Buffer) => stdout.push(chunk));
  onLines(child.stderr, (line) => {
    try {
      const event = JSON.parse(line) as { event?: string; phase?: Phase };
      if (event.event === 'phase' && event.phase !== undefined) {
        onPhase(event.phase);
        return;
      }
    } catch {
      // not a JSON event
    }
    stderr.push(line);
  });

  // Watchdog: setup + warm-up + window + drain normally take far less than this bound.
  const limitMs = (options.warmup + options.duration + 120) * 1_000;
  let timedOut = false;
  const watchdog = setTimeout(() => {
    timedOut = true;
    child.kill('SIGKILL');
    if (options.env === 'docker') void tryRun('docker', ['rm', '-f', LOADGEN_CONTAINER]);
  }, limitMs);
  const exitCode = await new Promise<number | null>((resolve) => child.once('exit', resolve));
  clearTimeout(watchdog);
  if (timedOut) throw new Error(`loadgen watchdog: no exit after ${limitMs / 1_000} s`);
  if (exitCode !== 0) throw new Error(`loadgen exited with ${exitCode}: ${stderr.join('\n')}`);
  return JSON.parse(Buffer.concat(stdout).toString('utf8')) as LoadgenResult;
}
