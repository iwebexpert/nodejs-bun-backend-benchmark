/**
 * Unattended study orchestrator: one process drives the whole night.
 *
 *   node bench/src/study/run-study.ts --id 2026-12-01-m4max            # start, or continue after an interruption
 *
 * Stages (each persisted in results/<id>/study-state.json; completed stages are skipped on restart):
 *   preflight → build → ready-check → docker (full-docker) → native (full-native) → supplement → static → report
 *
 * - Keeps the Mac awake with `caffeinate -ims -w <this pid>` (released automatically when this process ends).
 * - Every stage runs as a child process with a timeout and a bounded number of retries; the harness stages
 *   always run with --resume, so a retry or a restart never repeats a completed measurement.
 * - Every minute: load average and macOS thermal state → monitor.ndjson; harness progress → study-state.json.
 * - SIGINT/SIGTERM: the running harness is stopped (it removes its own containers/processes), state is saved.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, createWriteStream } from 'node:fs';
import { loadavg } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT } from '../harness/config.ts';

const { values } = parseArgs({
  options: {
    id: { type: 'string', default: `${new Date().toISOString().slice(0, 10)}-m4max` },
    /** Hard budget for the whole study (preparation + measurements + processing), from the first start. */
    'budget-hours': { type: 'string', default: '8.5' },
  },
});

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

const STAGES = ['preflight', 'build', 'ready-check', 'docker', 'native', 'supplement', 'static', 'report'] as const;

function load(): StudyState {
  if (existsSync(stateFile)) {
    const previous = JSON.parse(readFileSync(stateFile, 'utf8')) as StudyState;
    for (const stage of STAGES) if (previous.stages[stage]?.status === 'running') previous.stages[stage].status = 'pending';
    return { ...previous, status: 'running' };
  }
  const startedAt = new Date();
  const budgetHours = Number(values['budget-hours']);
  return {
    id: values.id,
    status: 'running',
    stage: null,
    startedAt: startedAt.toISOString(),
    updatedAt: startedAt.toISOString(),
    budgetHours,
    deadline: new Date(startedAt.getTime() + budgetHours * 3_600_000).toISOString(),
    stages: Object.fromEntries(STAGES.map((stage) => [stage, { status: 'pending', attempts: 0 }])),
    plans: {
      'ready-check': 'bench/plans/ready-check.json',
      docker: 'bench/plans/full-docker.json',
      native: 'bench/plans/full-native.json',
    },
    harness: {},
    issues: [],
    resumeCommand: `caffeinate -ims node bench/src/study/run-study.ts --id ${values.id}`,
    results: {
      docker: `results/${values.id}/docker`,
      native: `results/${values.id}/native`,
      readyCheck: `results/${values.id}/ready-check`,
      logs: `results/${values.id}/logs`,
      monitor: `results/${values.id}/monitor.ndjson`,
    },
  };
}

const state = load();
function save(): void {
  state.updatedAt = new Date().toISOString();
  for (const [key, dir, planName] of [['docker', 'docker', 'full-docker'], ['native', 'native', 'full-native'], ['supplement-docker', 'docker', 'supplement-docker']] as const) {
    // one progress file per plan: a supplement run into the same --out must not overwrite the main stage's record
    const progress = join(studyDir, dir, `progress-${planName}.json`);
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
    child.once('exit', (code) => {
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
    child.once('exit', () => resolve(text.trim()));
    child.once('error', () => resolve(''));
  });
}

/* ------------------------------------------------------------------ stages */

async function stage(name: (typeof STAGES)[number], body: () => Promise<boolean | 'skipped'>): Promise<void> {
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
  entry.status = outcome === 'skipped' ? 'skipped' : outcome ? 'completed' : 'failed';
  save();
  log(`stage ${name}: ${entry.status} in ${entry.durationMinutes} min`);
}

/** Harness stage: --resume makes retries and restarts idempotent; at most `retries` extra attempts. */
async function harness(label: string, plan: string, out: string, timeoutMinutes: number, retries = 2): Promise<boolean> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const code = await runCommand(label, 'node', ['bench/src/harness/run.ts', '--plan', plan, '--out', out, '--resume'], timeoutMinutes);
    if (code === 0) return true;
    issue(`${label}: harness exited with ${code} (attempt ${attempt + 1}/${retries + 1})`);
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
    macos: await capture('sw_vers', ['-productVersion']),
  };
  log(`versions ${JSON.stringify(versions)}`);
  if (versions.node !== 'v24.22.3' || !versions.bun.startsWith('1.4.5')) throw new Error(`unexpected runtime versions ${JSON.stringify(versions)}`);
  // Docker Desktop: start it if needed (user-approved) and wait up to 5 minutes.
  for (let attempt = 0; attempt < 30; attempt++) {
    if ((await capture('docker', ['info', '--format', '{{.ServerVersion}}'])) !== '') break;
    if (attempt === 0) {
      log('Docker is not running: starting Docker Desktop');
      await capture('open', ['-a', 'Docker']);
    }
    if (attempt === 29) throw new Error('Docker did not become ready within 5 minutes');
    await sleep(10_000);
  }
  // Let post-boot background activity settle: 1-min load < 2.5 and 5-min load < 3.5 (14 cores), at most 15 min.
  for (let minute = 0; minute <= 15; minute++) {
    const [one, five] = loadavg();
    if ((one ?? 0) < 2.5 && (five ?? 0) < 3.5) {
      log(`system settled: load ${loadavg().map((v) => v.toFixed(2)).join(' ')}`);
      return true;
    }
    if (minute === 15) {
      issue(`load still elevated after 15 min (${loadavg().map((v) => v.toFixed(2)).join(' ')}); continuing`);
      return true;
    }
    await sleep(60_000);
  }
  return true;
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
async function supplement(): Promise<boolean | 'skipped'> {
  const plans: { env: string; dir: string; base: string; cvLimit: number }[] = [
    { env: 'docker', dir: join(studyDir, 'docker'), base: 'bench/plans/full-docker.json', cvLimit: 5 },
    { env: 'native', dir: join(studyDir, 'native'), base: 'bench/plans/full-native.json', cvLimit: 3 },
  ];
  let ran = false;
  for (const { env, dir, base, cvLimit } of plans) {
    const summaryFile = join(dir, 'summary.json');
    if (!existsSync(summaryFile)) continue;
    const rows = (JSON.parse(readFileSync(summaryFile, 'utf8')) as { rows: SummaryRow[] }).rows;
    const candidates = rows
      .filter((row) => row.runKey === 'mixed-closed-c64' && row.repetitions <= 3)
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
      repetitionOffset: 3,
      runs: [{ ...mixed, repetitions: 2 }],
    };
    const planPath = join('results', values.id, 'plans', `supplement-${env}.json`);
    mkdirSync(join(ROOT, 'results', values.id, 'plans'), { recursive: true });
    writeFileSync(join(ROOT, planPath), `${JSON.stringify(plan, null, 2)}\n`);
    log(`supplement ${env}: ${candidates.length} configuration(s): ${candidates.join(', ')}`);
    await harness(`supplement-${env}`, planPath, `results/${values.id}/${env}`, neededMinutes * 2 + 10, 1);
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

// Keep the machine awake for as long as this process lives (display may sleep).
const caffeinate = spawn('caffeinate', ['-ims', '-w', String(process.pid)], { stdio: 'ignore' });
caffeinate.unref();

const monitor = setInterval(() => {
  void (async () => {
    const therm = await capture('pmset', ['-g', 'therm']);
    const [one, five, fifteen] = loadavg();
    appendFileSync(
      monitorFile,
      `${JSON.stringify({
        at: new Date().toISOString(),
        stage: state.stage,
        load: [one, five, fifteen].map((value) => Math.round((value ?? 0) * 100) / 100),
        thermalWarning: /warning level/i.test(therm) && !/No thermal warning/i.test(therm) ? therm.split('\n')[0] : null,
        performanceWarning: /No performance warning/i.test(therm) ? null : therm.split('\n')[1] ?? null,
      })}\n`,
    );
    save();
  })();
}, 60_000);
monitor.unref();

async function main(): Promise<void> {
  save();
  log(`study ${state.id}: start; deadline ${state.deadline}`);
  await stage('preflight', preflight);
  if (state.stages['preflight']?.status !== 'completed') throw new Error('preflight failed');
  await stage('build', build);
  if (state.stages['build']?.status !== 'completed') throw new Error('build failed');
  await stage('ready-check', () => harness('ready-check', 'bench/plans/ready-check.json', `results/${values.id}/ready-check`, 30, 1));
  if (state.stages['ready-check']?.status !== 'completed') throw new Error('ready-check failed');
  if (!stopping) await stage('docker', () => harness('docker', 'bench/plans/full-docker.json', `results/${values.id}/docker`, 450));
  if (!stopping) await stage('native', () => harness('native', 'bench/plans/full-native.json', `results/${values.id}/native`, 130));
  if (!stopping) await stage('supplement', supplement);
  if (!stopping) {
    await stage('static', async () => (await runCommand('static', 'node', ['bench/src/metrics/static.ts', '--backend', 'all', '--out', `results/${values.id}/docker`], 30)) === 0);
  }
  if (!stopping) {
    await stage('report', async () => {
      let ok = true;
      for (const dir of ['docker', 'native']) {
        ok = (await runCommand('report', 'node', ['bench/src/report/summarize.ts', `results/${values.id}/${dir}`], 10)) === 0 && ok;
      }
      if (existsSync(join(ROOT, 'bench/src/report/analyze.ts'))) {
        ok = (await runCommand('report', 'node', ['bench/src/report/analyze.ts', '--study', `results/${values.id}`], 15)) === 0 && ok;
      }
      return ok;
    });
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
    state.status = 'failed';
    save();
    process.exitCode = 1;
  })
  .finally(() => {
    clearInterval(monitor);
    // caffeinate -w exits together with this process.
  });
