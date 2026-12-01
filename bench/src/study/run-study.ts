/**
 * Unattended study orchestrator: one process drives the whole night.
 *
 *   node bench/src/study/run-study.ts --id 2026-12-01-m4max                                  # macOS default profile
 *   node bench/src/study/run-study.ts --id <id> --profile bench/study-profiles/amd-ryzen.json  # Linux profile
 *
 * Stages (each persisted in results/<id>/study-state.json; completed stages are skipped on restart).
 * Default (macOS) profile: preflight → build → ready-check → docker → native → supplement → static → report.
 * A profile (JSON) lists the stages after preflight/build: harness plans, `images` (build every image once and
 * lock their IDs), `supplement`, `diagnostics`, `static`, `report`; optional stages run only with enough budget.
 *
 * - macOS: keeps the Mac awake with `caffeinate -ims -w <this pid>`; Linux: no sleep handling needed (server VM).
 * - Every stage runs as a child process with a timeout and a bounded number of retries; the harness stages
 *   always run with --resume, so a retry or a restart never repeats a completed measurement.
 * - Every minute → monitor.ndjson: load average and macOS thermal state, or on Linux CPU busy/steal per vCPU group,
 *   available memory, free disk and (when exposed) temperature; harness progress → study-state.json.
 * - SIGINT/SIGTERM: the running harness is stopped (it removes its own containers/processes), state is saved.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync, createWriteStream } from 'node:fs';
import { loadavg } from 'node:os';
import { statfsSync } from 'node:fs';
import { readCpuTimes, summarizeHostCpu, type CpuTimes } from '../harness/hostcpu.ts';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT } from '../harness/config.ts';

const { values } = parseArgs({
  options: {
    id: { type: 'string', default: `${new Date().toISOString().slice(0, 10)}-m4max` },
    /** Hard budget for the whole study (preparation + measurements + processing), from the first start. */
    'budget-hours': { type: 'string' },
    /** Study profile (JSON). Default: the macOS profile of the 2026-12-01-m4max study. */
    profile: { type: 'string' },
  },
});

/* ------------------------------------------------------------------ profile */

interface HarnessStage {
  kind: 'harness';
  name: string;
  plan: string;
  out: string;
  timeoutMinutes: number;
  retries?: number;
  /** A failed required stage stops the study (functional gate). */
  required?: boolean;
  /** Optional stage: skipped (not failed) when less budget than this remains. */
  minBudgetMinutes?: number;
}
interface SupplementSpec {
  env: string;
  out: string;
  base: string;
  /** Between-run CV limit of closed mixed throughput (%), above which 2 extra repetitions are run. */
  cvLimit: number;
  /** Repetitions of the base plan: supplementary repetitions are numbered after it. */
  baseRepetitions: number;
}
type StageDef =
  | HarnessStage
  | { kind: 'images'; name: string; plan: string; timeoutMinutes: number }
  | { kind: 'supplement'; name: string; specs: SupplementSpec[]; minBudgetMinutes?: number }
  | { kind: 'diagnostics'; name: string; config: string; timeoutMinutes: number; minBudgetMinutes?: number }
  | { kind: 'static'; name: string; out: string }
  | { kind: 'report'; name: string; dirs: string[] };
interface Profile {
  name: string;
  budgetHours: number;
  preflight: {
    maxLoad1: number;
    maxLoad5: number;
    settleMinutes: number;
    maxStealPercent?: number;
    minFreeDiskGiB?: number;
    /** Linux: minimum MemAvailable (GiB). */
    minMemAvailableGiB?: number;
    /** Consecutive passing probes required (each ≈ 30 s on Linux). Default 1. */
    stableProbes?: number;
    /** Fail closed: if the environment does not settle within settleMinutes, the study does not start. */
    failClosed?: boolean;
  };
  /** Linux: hypervisor-interference policy passed to the harness (see INTERFERENCE in harness/run.ts). */
  interference?: { quietStealPercent: number; quietTimeoutSeconds: number; maxRunStealPercent: number; remeasure: number };
  /** CPUs (taskset list) for the orchestrator, harness and helpers on Linux — keeps them off server/generator vCPUs. */
  housekeepingCpus?: string;
  /** vCPU groups reported by the monitor (Linux). */
  monitorCpus?: { server: string; loadgen: string };
  stages: StageDef[];
}

const MAC_PROFILE: Profile = {
  name: 'mac-studio',
  budgetHours: 8.5,
  preflight: { maxLoad1: 2.5, maxLoad5: 3.5, settleMinutes: 15 },
  stages: [
    { kind: 'harness', name: 'ready-check', plan: 'bench/plans/ready-check.json', out: 'ready-check', timeoutMinutes: 30, retries: 1, required: true },
    { kind: 'harness', name: 'docker', plan: 'bench/plans/full-docker.json', out: 'docker', timeoutMinutes: 450 },
    { kind: 'harness', name: 'native', plan: 'bench/plans/full-native.json', out: 'native', timeoutMinutes: 130 },
    {
      kind: 'supplement',
      name: 'supplement',
      specs: [
        { env: 'docker', out: 'docker', base: 'bench/plans/full-docker.json', cvLimit: 5, baseRepetitions: 3 },
        { env: 'native', out: 'native', base: 'bench/plans/full-native.json', cvLimit: 3, baseRepetitions: 3 },
      ],
    },
    { kind: 'static', name: 'static', out: 'docker' },
    { kind: 'report', name: 'report', dirs: ['docker', 'native'] },
  ],
};

const profile: Profile =
  values.profile === undefined ? MAC_PROFILE : (JSON.parse(readFileSync(join(ROOT, values.profile), 'utf8')) as Profile);
const isLinux = process.platform === 'linux';
if (profile.interference !== undefined) {
  process.env['NBB_QUIET_STEAL_PERCENT'] = String(profile.interference.quietStealPercent);
  process.env['NBB_QUIET_TIMEOUT_SECONDS'] = String(profile.interference.quietTimeoutSeconds);
  process.env['NBB_MAX_RUN_STEAL_PERCENT'] = String(profile.interference.maxRunStealPercent);
  process.env['NBB_REMEASURE'] = String(profile.interference.remeasure);
}
const EXIT_INTERFERENCE = 75;

const studyDir = join(ROOT, 'results', values.id);
const logDir = join(studyDir, 'logs');
mkdirSync(logDir, { recursive: true });
const stateFile = join(studyDir, 'study-state.json');
const monitorFile = join(studyDir, 'monitor.ndjson');

type StageStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
interface StageState {
  status: StageStatus;
  attempts: number;
  startedAt?: string;
  finishedAt?: string;
  durationMinutes?: number;
  exitCode?: number | null;
  note?: string;
}
interface StudyState {
  id: string;
  status: 'running' | 'completed' | 'partial' | 'interrupted' | 'failed';
  stage: string | null;
  startedAt: string;
  updatedAt: string;
  budgetHours: number;
  deadline: string;
  stages: Record<string, StageState>;
  plans: Record<string, string>;
  harness: Record<string, unknown>;
  issues: string[];
  resumeCommand: string;
  results: Record<string, string>;
}

const STAGES: string[] = ['preflight', 'build', ...profile.stages.map((stage) => stage.name)];
const planName = (plan: string): string => (JSON.parse(readFileSync(join(ROOT, plan), 'utf8')) as { name: string }).name;
const imageLock = (): string | null => {
  const images = profile.stages.find((stage) => stage.kind === 'images');
  return images === undefined ? null : `results/${values.id}/images/images.lock.json`;
};

function load(): StudyState {
  if (existsSync(stateFile)) {
    const previous = JSON.parse(readFileSync(stateFile, 'utf8')) as StudyState;
    for (const stage of STAGES) {
      previous.stages[stage] ??= { status: 'pending', attempts: 0 };
      if (previous.stages[stage].status === 'running') previous.stages[stage].status = 'pending';
    }
    return { ...previous, status: 'running' };
  }
  const startedAt = new Date();
  const budgetHours = Number(values['budget-hours'] ?? profile.budgetHours);
  return {
    id: values.id,
    status: 'running',
    stage: null,
    startedAt: startedAt.toISOString(),
    updatedAt: startedAt.toISOString(),
    budgetHours,
    deadline: new Date(startedAt.getTime() + budgetHours * 3_600_000).toISOString(),
    stages: Object.fromEntries(STAGES.map((stage) => [stage, { status: 'pending', attempts: 0 }])),
    plans: Object.fromEntries(
      profile.stages.flatMap((stage) => (stage.kind === 'harness' || stage.kind === 'images' ? [[stage.name, stage.plan]] : [])),
    ),
    harness: {},
    issues: [],
    resumeCommand: `node bench/src/study/run-study.ts --id ${values.id}${values.profile === undefined ? '' : ` --profile ${values.profile}`}`,
    results: {
      ...Object.fromEntries(profile.stages.flatMap((stage) => (stage.kind === 'harness' ? [[stage.name, `results/${values.id}/${stage.out}`]] : []))),
      logs: `results/${values.id}/logs`,
      monitor: `results/${values.id}/monitor.ndjson`,
    },
  };
}

const state = load();
function save(): void {
  state.updatedAt = new Date().toISOString();
  const tracked = [
    ...profile.stages.flatMap((stage) => (stage.kind === 'harness' ? [[stage.name, stage.out, planName(stage.plan)] as const] : [])),
    ...profile.stages.flatMap((stage) => (stage.kind === 'supplement' ? stage.specs.map((spec) => [`supplement-${spec.env}`, spec.out, `supplement-${spec.env}`] as const) : [])),
  ];
  for (const [key, dir, name] of tracked) {
    // one progress file per plan: a supplement run into the same --out must not overwrite the main stage's record
    const progress = join(studyDir, dir, `progress-${name}.json`);
    if (existsSync(progress)) {
      try {
        state.harness[key] = JSON.parse(readFileSync(progress, 'utf8'));
      } catch {
        // file being rewritten; next tick
      }
    }
  }
  writeFileSync(`${stateFile}.tmp`, `${JSON.stringify(state, null, 1)}\n`);
  renameSync(`${stateFile}.tmp`, stateFile);
}
function log(message: string): void {
  const line = `[${new Date().toISOString()}] ${message}`;
  process.stdout.write(`${line}\n`);
  appendFileSync(join(logDir, 'orchestrator.log'), `${line}\n`);
}
function issue(message: string): void {
  state.issues.push(`${new Date().toISOString()} ${message}`);
  log(`ISSUE ${message}`);
  save();
}
const remainingMinutes = (): number => (Date.parse(state.deadline) - Date.now()) / 60_000;
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/* ------------------------------------------------------------------ child processes */

let current: ChildProcess | null = null;

function runCommand(label: string, command: string, args: string[], timeoutMinutes: number): Promise<number | null> {
  return new Promise((resolve) => {
    const output = createWriteStream(join(logDir, `${label}.log`), { flags: 'a' });
    output.write(`\n===== ${new Date().toISOString()} ${command} ${args.join(' ')}\n`);
    const child = spawn(command, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    current = child;
    child.stdout.pipe(output, { end: false });
    child.stderr.pipe(output, { end: false });
    const timer = setTimeout(() => {
      issue(`${label}: timeout after ${timeoutMinutes} min — sending SIGTERM`);
      child.kill('SIGTERM');
      setTimeout(() => child.kill('SIGKILL'), 30_000).unref();
    }, timeoutMinutes * 60_000);
    // 'close' (not 'exit'): fires only after stdout/stderr are drained, so no output is lost or written after end.
    child.once('close', (code) => {
      clearTimeout(timer);
      current = null;
      output.end(`===== exit ${code}\n`);
      resolve(code);
    });
  });
}

async function capture(command: string, args: string[]): Promise<string> {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] });
    let text = '';
    child.stdout.on('data', (chunk: Buffer) => (text += chunk.toString()));
    // 'close', not 'exit': 'exit' can fire before stdout is read (empty `node --version` on Linux).
    child.once('close', () => resolve(text.trim()));
    child.once('error', () => resolve(''));
  });
}

/* ------------------------------------------------------------------ stages */

async function stage(name: string, body: () => Promise<boolean | 'skipped'>): Promise<void> {
  const entry = state.stages[name] as StageState;
  if (entry.status === 'completed' || entry.status === 'skipped') return;
  state.stage = name;
  entry.status = 'running';
  entry.attempts++;
  entry.startedAt = new Date().toISOString();
  save();
  log(`stage ${name}: start (attempt ${entry.attempts}, ${remainingMinutes().toFixed(0)} min of budget left)`);
  let outcome: boolean | 'skipped' = false;
  try {
    outcome = await body();
  } catch (error) {
    issue(`${name}: ${(error as Error).message}`);
  }
  entry.finishedAt = new Date().toISOString();
  entry.durationMinutes = Math.round((Date.parse(entry.finishedAt) - Date.parse(entry.startedAt)) / 6_000) / 10;
  // A stage cut short by a graceful stop is not a failure: it stays pending and resumes on the next start.
  entry.status = outcome === 'skipped' ? 'skipped' : outcome ? 'completed' : stopping ? 'pending' : 'failed';
  save();
  log(`stage ${name}: ${stopping && entry.status === 'pending' ? 'interrupted' : entry.status} in ${entry.durationMinutes} min`);
}

/** Harness stage: --resume makes retries and restarts idempotent; at most `retries` extra attempts. */
async function harness(label: string, plan: string, out: string, timeoutMinutes: number, retries = 2): Promise<boolean> {
  for (let attempt = 0; attempt <= retries; ) {
    const lock = imageLock();
    const extra = lock === null ? [] : ['--skip-build', '--image-lock', lock];
    // Hard deadline: a stage never runs past the study budget (10 min stay reserved for static metrics and report).
    const timeout = Math.min(timeoutMinutes, remainingMinutes() - 10);
    if (timeout < 2) {
      issue(`${label}: no budget left before the deadline; stage left resumable`);
      return false;
    }
    const code = await runCommand(label, 'node', ['bench/src/harness/run.ts', '--plan', plan, '--out', out, '--resume', ...extra], timeout);
    if (code === 0) return true;
    if (code === EXIT_INTERFERENCE && !stopping) {
      issue(`${label}: harness stopped for persistent hypervisor interference — measurements paused until the host is quiet`);
      if (await waitForQuietHost(label)) continue; // not counted as an attempt: nothing was recorded under interference
      issue(`${label}: host did not become quiet before the deadline; stage left resumable`);
      return false;
    }
    attempt++;
    issue(`${label}: harness exited with ${code} (attempt ${attempt}/${retries + 1})`);
    if (stopping || remainingMinutes() < 30) return false;
    await sleep(10_000);
  }
  return false;
}

async function preflight(): Promise<boolean> {
  const versions = {
    node: await capture('node', ['--version']),
    bun: await capture('bun', ['--revision']),
    pnpm: await capture('pnpm', ['--version']),
    docker: await capture('docker', ['version', '--format', '{{.Server.Version}}']),
    os: isLinux ? await capture('sh', ['-c', '. /etc/os-release && echo "$PRETTY_NAME $(uname -r)"']) : await capture('sw_vers', ['-productVersion']),
  };
  log(`versions ${JSON.stringify(versions)}`);
  if (versions.node !== 'v24.22.3' || !versions.bun.startsWith('1.4.5')) throw new Error(`unexpected runtime versions ${JSON.stringify(versions)}`);
  // Docker: on macOS start Docker Desktop if needed (user-approved); wait up to 5 minutes.
  for (let attempt = 0; attempt < 30; attempt++) {
    if ((await capture('docker', ['info', '--format', '{{.ServerVersion}}'])) !== '') break;
    if (attempt === 0 && !isLinux) {
      log('Docker is not running: starting Docker Desktop');
      await capture('open', ['-a', 'Docker']);
    }
    if (attempt === 29) throw new Error('Docker did not become ready within 5 minutes');
    await sleep(10_000);
  }
  if (isLinux && profile.preflight.minFreeDiskGiB !== undefined) {
    const free = freeDiskGiB();
    log(`free disk: ${free.toFixed(1)} GiB`);
    if (free < profile.preflight.minFreeDiskGiB) throw new Error(`only ${free.toFixed(1)} GiB free, ${profile.preflight.minFreeDiskGiB} GiB required`);
  }
  // Let background activity settle (load average; on Linux VMs also hypervisor steal, memory, foreign containers).
  const { settleMinutes, failClosed } = profile.preflight;
  const needed = profile.preflight.stableProbes ?? 1;
  const until = Date.now() + settleMinutes * 60_000;
  let passed = 0;
  let last = '';
  for (;;) {
    const probe = await environmentProbe();
    last = probe.summary;
    passed = probe.ok ? passed + 1 : 0;
    if (passed >= needed) {
      log(`system settled (${needed} consecutive probe(s)): ${probe.summary}`);
      return true;
    }
    if (Date.now() >= until) {
      if (failClosed === true) {
        issue(`preflight: environment did not meet the conditions within ${settleMinutes} min (${last}) — fail closed, the study does not start`);
        return false;
      }
      issue(`system not settled after ${settleMinutes} min (${last}); continuing — per-run steal is recorded and flagged`);
      return true;
    }
    if (!probe.ok) log(`waiting for a quiet system: ${probe.summary}`);
    await sleep(isLinux ? 15_000 : 60_000);
  }
}

/** One environment check against the profile's preflight limits (Linux probe takes ≈ 30 s for steal). */
async function environmentProbe(): Promise<{ ok: boolean; summary: string }> {
  const { maxLoad1, maxLoad5, maxStealPercent, minMemAvailableGiB } = profile.preflight;
  const steal = isLinux ? await stealProbe(30) : 0; // first, so that load and steal describe the same moment
  const [one = 0, five = 0, fifteen = 0] = loadavg();
  const problems: string[] = [];
  if (one >= maxLoad1) problems.push(`load1 ${one.toFixed(2)} >= ${maxLoad1}`);
  if (five >= maxLoad5) problems.push(`load5 ${five.toFixed(2)} >= ${maxLoad5}`);
  let extra = '';
  if (isLinux) {
    if (maxStealPercent !== undefined && steal > maxStealPercent) problems.push(`steal ${steal.toFixed(2)}% > ${maxStealPercent}%`);
    const memGiB = Number(/^MemAvailable:\s+(\d+)/m.exec(readFileSync('/proc/meminfo', 'utf8'))?.[1] ?? 0) / 2 ** 20;
    if (minMemAvailableGiB !== undefined && memGiB < minMemAvailableGiB) problems.push(`MemAvailable ${memGiB.toFixed(1)} GiB < ${minMemAvailableGiB}`);
    const foreign = (await capture('docker', ['ps', '--format', '{{.Names}}'])).split('\n').filter((name) => name !== '' && !name.startsWith('nbb-')).length;
    if (foreign > 0) problems.push(`${foreign} non-benchmark container(s) running`);
    extra = `, steal ${steal.toFixed(2)}%, MemAvailable ${memGiB.toFixed(1)} GiB, foreign containers ${foreign}`;
  }
  const summary = `load ${[one, five, fifteen].map((v) => v.toFixed(2)).join(' ')}${extra}${problems.length > 0 ? ` — not met: ${problems.join('; ')}` : ''}`;
  return { ok: problems.length === 0, summary };
}

/** After a harness stopped for persistent interference: wait until the host passes the preflight probes again. */
async function waitForQuietHost(label: string): Promise<boolean> {
  const needed = profile.preflight.stableProbes ?? 1;
  let passed = 0;
  let lastLog = 0;
  while (!stopping && remainingMinutes() > 30) {
    const probe = await environmentProbe();
    passed = probe.ok ? passed + 1 : 0;
    if (passed >= needed) {
      log(`${label}: host quiet again (${probe.summary}); resuming`);
      return true;
    }
    if (Date.now() - lastLog > 10 * 60_000) {
      log(`${label}: measurements paused, waiting for a quiet host: ${probe.summary}`);
      lastLog = Date.now();
    }
    await sleep(30_000);
  }
  return false;
}

function freeDiskGiB(): number {
  const stats = statfsSync(studyDir);
  return (stats.bavail * stats.bsize) / 2 ** 30;
}

/** Whole-guest steal share over `seconds` (Linux). */
async function stealProbe(seconds: number): Promise<number> {
  const start = readCpuTimes();
  await sleep(seconds * 1_000);
  return summarizeHostCpu(start, readCpuTimes(), undefined, undefined)?.['all']?.stealPercent ?? 0;
}

async function build(): Promise<boolean> {
  for (const [label, args] of [
    ['install', ['install', '--frozen-lockfile']],
    ['build', ['build']],
    ['typecheck', ['typecheck']],
    ['unit-tests', ['test:unit']],
  ] as const) {
    const code = await runCommand(`build-${label}`, 'pnpm', [...args], 20);
    if (code !== 0) throw new Error(`pnpm ${args.join(' ')} failed (${code})`);
  }
  return true;
}

interface SummaryRow {
  runKey: string;
  target: string;
  model: string;
  repetitions: number;
  throughput: { cvPercent: number };
  driftWorstPercent: number;
  errorRateMax: number;
}

/**
 * Objective need for more data: closed `mixed` runs whose between-run CV exceeds the noise budget
 * (Docker 5 %, native 3 %), or with errors or > 5 % in-run drift. Two extra repetitions each, if time allows.
 */
async function supplement(specs: SupplementSpec[]): Promise<boolean | 'skipped'> {
  let ran = false;
  for (const { env, out, base, cvLimit, baseRepetitions } of specs) {
    const dir = join(studyDir, out);
    const summaryFile = join(dir, 'summary.json');
    if (!existsSync(summaryFile)) continue;
    const rows = (JSON.parse(readFileSync(summaryFile, 'utf8')) as { rows: SummaryRow[] }).rows;
    const candidates = rows
      .filter((row) => row.runKey === 'mixed-closed-c64' && row.repetitions <= baseRepetitions)
      .filter((row) => row.throughput.cvPercent > cvLimit || Math.abs(row.driftWorstPercent) > 5 || row.errorRateMax > 0.001)
      .map((row) => row.target);
    if (candidates.length === 0) {
      log(`supplement ${env}: no configuration needs extra repetitions`);
      continue;
    }
    const basePlan = JSON.parse(readFileSync(join(ROOT, base), 'utf8')) as { runs: { key: string; warmup: number; duration: number }[] };
    const mixed = basePlan.runs.find((run) => run.key === 'mixed-closed-c64');
    if (mixed === undefined) continue;
    const neededMinutes = (candidates.length * 2 * (mixed.warmup + mixed.duration + 7)) / 60 + 2;
    if (remainingMinutes() - neededMinutes < 50) {
      issue(`supplement ${env}: ${candidates.length} candidate(s) (${candidates.join(', ')}) but not enough budget (${neededMinutes.toFixed(0)} min needed)`);
      continue;
    }
    const plan = {
      ...JSON.parse(readFileSync(join(ROOT, base), 'utf8')),
      name: `supplement-${env}`,
      description: `Two extra mixed-closed repetitions for configurations above the noise budget: ${candidates.join(', ')}`,
      targets: candidates.map((id) => {
        const [backend, rest] = id.split('@') as [string, string];
        const [runtime, environment] = rest.split('-') as [string, string];
        return { backend, runtime, env: environment };
      }),
      contractTests: false,
      coldStarts: 0,
      repetitionOffset: baseRepetitions,
      runs: [{ ...mixed, repetitions: 2 }],
    };
    const planPath = join('results', values.id, 'plans', `supplement-${env}.json`);
    mkdirSync(join(ROOT, 'results', values.id, 'plans'), { recursive: true });
    writeFileSync(join(ROOT, planPath), `${JSON.stringify(plan, null, 2)}\n`);
    log(`supplement ${env}: ${candidates.length} configuration(s): ${candidates.join(', ')}`);
    await harness(`supplement-${env}`, planPath, `results/${values.id}/${out}`, neededMinutes * 2 + 10, 1);
    ran = true;
  }
  return ran ? true : 'skipped';
}

/* ------------------------------------------------------------------ main */

let stopping = false;
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    if (stopping) return;
    stopping = true;
    log(`received ${signal}: stopping the current stage`);
    state.status = 'interrupted';
    save();
    current?.kill('SIGTERM');
    setTimeout(() => process.exit(130), 40_000).unref();
  });
}

// macOS: keep the machine awake for as long as this process lives (display may sleep).
if (!isLinux) spawn('caffeinate', ['-ims', '-w', String(process.pid)], { stdio: 'ignore' }).unref();
// Linux: keep the orchestrator, the harness and every helper it spawns (contract tests, docker CLI, pnpm) on the
// housekeeping vCPUs; native servers and the load generator are pinned explicitly by the harness (taskset).
if (isLinux && profile.housekeepingCpus !== undefined) {
  spawn('taskset', ['-a', '-pc', profile.housekeepingCpus, String(process.pid)], { stdio: 'ignore' });
}

let lastCpu: CpuTimes | null = readCpuTimes();
function linuxSensors(): Record<string, unknown> {
  const cpu = readCpuTimes();
  const groups = summarizeHostCpu(lastCpu, cpu, profile.monitorCpus?.server, profile.monitorCpus?.loadgen);
  lastCpu = cpu;
  const meminfo = readFileSync('/proc/meminfo', 'utf8');
  const kib = (key: string): number => Number(new RegExp(`^${key}:\\s+(\\d+)`, 'm').exec(meminfo)?.[1] ?? 0);
  const temperatures: number[] = [];
  for (const base of ['/sys/class/thermal', '/sys/class/hwmon']) {
    try {
      for (const entry of readdirSync(base)) {
        for (const file of ['temp', 'temp1_input']) {
          const path = join(base, entry, file);
          if (existsSync(path)) temperatures.push(Number(readFileSync(path, 'utf8')) / 1000);
        }
      }
    } catch {
      // not exposed (typical inside a VM)
    }
  }
  return {
    cpu: groups,
    memAvailableMiB: Math.round(kib('MemAvailable') / 1024),
    freeDiskGiB: Math.round(freeDiskGiB() * 10) / 10,
    temperaturesC: temperatures.length > 0 ? temperatures : null,
  };
}

const monitor = setInterval(() => {
  void (async () => {
    const [one, five, fifteen] = loadavg();
    const base = { at: new Date().toISOString(), stage: state.stage, load: [one, five, fifteen].map((value) => Math.round((value ?? 0) * 100) / 100) };
    let extra: Record<string, unknown>;
    if (isLinux) {
      extra = linuxSensors();
    } else {
      const therm = await capture('pmset', ['-g', 'therm']);
      extra = {
        thermalWarning: /warning level/i.test(therm) && !/No thermal warning/i.test(therm) ? therm.split('\n')[0] : null,
        performanceWarning: /No performance warning/i.test(therm) ? null : therm.split('\n')[1] ?? null,
      };
    }
    appendFileSync(monitorFile, `${JSON.stringify({ ...base, ...extra })}\n`);
    save();
  })();
}, 60_000);
monitor.unref();

async function runStage(def: StageDef): Promise<void> {
  const enough = (minutes: number | undefined): boolean => minutes === undefined || remainingMinutes() >= minutes;
  switch (def.kind) {
    case 'harness':
      if (!enough(def.minBudgetMinutes)) {
        await stage(def.name, async () => {
          issue(`${def.name}: skipped, ${remainingMinutes().toFixed(0)} min of budget left (needs ${def.minBudgetMinutes})`);
          return 'skipped';
        });
        return;
      }
      await stage(def.name, () => harness(def.name, def.plan, `results/${values.id}/${def.out}`, def.timeoutMinutes, def.retries ?? 2));
      if (def.required === true && !stopping && state.stages[def.name]?.status !== 'completed') throw new Error(`${def.name} failed`);
      return;
    case 'images':
      // Build TypeScript and every image once; later stages verify the locked IDs instead of rebuilding.
      await stage(def.name, async () =>
        (await runCommand(def.name, 'node', ['bench/src/harness/run.ts', '--plan', def.plan, '--out', `results/${values.id}/images`, '--build-only'], def.timeoutMinutes)) === 0,
      );
      if (!stopping && state.stages[def.name]?.status !== 'completed') throw new Error('image build failed');
      return;
    case 'supplement':
      await stage(def.name, () => (enough(def.minBudgetMinutes) ? supplement(def.specs) : Promise.resolve('skipped' as const)));
      return;
    case 'diagnostics':
      await stage(def.name, async () => {
        if (!enough(def.minBudgetMinutes)) return 'skipped';
        const timeout = Math.max(5, Math.min(def.timeoutMinutes, remainingMinutes() - 15));
        return (await runCommand(def.name, 'node', ['bench/src/diag/run-diag.ts', '--config', def.config, '--study', `results/${values.id}`], timeout)) === 0;
      });
      return;
    case 'static':
      await stage(def.name, async () =>
        (await runCommand('static', 'node', ['bench/src/metrics/static.ts', '--backend', 'all', '--out', `results/${values.id}/${def.out}`], 30)) === 0,
      );
      return;
    case 'report':
      await stage(def.name, async () => {
        let ok = true;
        for (const dir of def.dirs) {
          if (!existsSync(join(studyDir, dir, 'runs'))) continue;
          ok = (await runCommand('report', 'node', ['bench/src/report/summarize.ts', `results/${values.id}/${dir}`], 10)) === 0 && ok;
        }
        ok = (await runCommand('report', 'node', ['bench/src/report/analyze.ts', '--study', `results/${values.id}`], 15)) === 0 && ok;
        return ok;
      });
      return;
  }
}

async function main(): Promise<void> {
  save();
  log(`study ${state.id} (profile ${profile.name}): start; deadline ${state.deadline}`);
  await stage('preflight', preflight);
  if (state.stages['preflight']?.status !== 'completed') throw new Error('preflight failed');
  await stage('build', build);
  if (state.stages['build']?.status !== 'completed') throw new Error('build failed');
  for (const def of profile.stages) {
    if (stopping) break;
    await runStage(def);
  }
  const failed = STAGES.filter((name) => state.stages[name]?.status === 'failed');
  state.status = stopping ? 'interrupted' : failed.length === 0 ? 'completed' : 'partial';
  state.stage = null;
  save();
  log(`study ${state.id}: ${state.status}${failed.length > 0 ? ` (failed stages: ${failed.join(', ')})` : ''}`);
}

main()
  .catch((error: unknown) => {
    issue(`fatal: ${(error as Error).message}`);
    state.status = stopping ? 'interrupted' : 'failed';
    save();
    process.exitCode = 1;
  })
  .finally(() => {
    clearInterval(monitor);
    // macOS: caffeinate -w exits together with this process.
  });
