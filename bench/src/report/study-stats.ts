/**
 * Unified study statistics, computed from raw records only (no summaries).
 *
 *   node bench/src/report/study-stats.ts results/2026-12-01-m4max results/2026-12-02-amd-ryzen --out results
 *   → results/STATISTICS.md, results/statistics.json
 *
 * Categories (identical rules for every study):
 * - main runs: load-harness run records of the primary series (<study>/docker, <study>/native), including the
 *   supplementary repetitions that the protocol adds for unstable groups (reported separately as well);
 * - auxiliary runs: load-harness run records of ready-check, calibration, drift sentinels and load curves;
 * - harness runs = main + auxiliary (every file under <dir>/runs/);
 * - diagnostic experiments: <study>/diag/<experiment>/result.json (profilers / GC tracing; not part of any table);
 * - intervention runs: <study>/diag-intervention/*.loadgen.json (runtime-flag experiments; not part of any table);
 * - requests: loadgen totals of the measurement window (`requests`) and of the warm-up (`warmupRequests`);
 * - contract checks: target × test executions (74 tests per target); equivalence checks: compared responses;
 * - cold starts: individual cold-start samples.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({ options: { out: { type: 'string' } }, allowPositionals: true });
if (positionals.length === 0 || values.out === undefined) throw new Error('usage: study-stats.ts <study>... --out <dir>');

const MAIN = ['docker', 'native'];
const AUXILIARY = ['ready-check', 'calibration', 'sentinel', 'curves'];

function walk(dir: string, suffix: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name), suffix) : e.name.endsWith(suffix) ? [join(dir, e.name)] : []));
}
const json = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;

interface Counts {
  runs: number;
  requests: number;
  warmupRequests: number;
  errors: number;
  targets: number;
  contractChecks: number;
  contractTargetsPassed: number;
  equivalenceChecks: number;
  equivalenceTargetsPassed: number;
  coldStarts: number;
}
const zero = (): Counts => ({ runs: 0, requests: 0, warmupRequests: 0, errors: 0, targets: 0, contractChecks: 0, contractTargetsPassed: 0, equivalenceChecks: 0, equivalenceTargetsPassed: 0, coldStarts: 0 });
const add = (a: Counts, b: Counts): Counts => Object.fromEntries(Object.keys(a).map((k) => [k, (a as unknown as Record<string, number>)[k]! + (b as unknown as Record<string, number>)[k]!])) as unknown as Counts;

function countDir(dir: string): Counts {
  const c = zero();
  for (const file of walk(join(dir, 'runs'), '.json')) {
    const record = json<{ loadgen: { totals: { requests: number; warmupRequests: number; errors: number } } }>(file);
    c.runs++;
    c.requests += record.loadgen.totals.requests;
    c.warmupRequests += record.loadgen.totals.warmupRequests;
    c.errors += record.loadgen.totals.errors;
  }
  c.targets = existsSync(join(dir, 'runs')) ? readdirSync(join(dir, 'runs')).length : 0;
  for (const file of walk(join(dir, 'contract'), '.json')) {
    const r = json<{ passed: boolean; tests: number; pass: number }>(file);
    c.contractChecks += r.tests;
    if (r.passed && r.pass === r.tests) c.contractTargetsPassed++;
  }
  for (const file of walk(join(dir, 'equivalence'), '.json')) {
    const r = json<{ passed: boolean; compared: number }>(file);
    c.equivalenceChecks += r.compared;
    if (r.passed) c.equivalenceTargetsPassed++;
  }
  for (const file of walk(join(dir, 'coldstart'), '.json')) c.coldStarts += json<{ samples: unknown[] }>(file).samples.length;
  return c;
}

function supplementary(study: string): number {
  // Repetitions added by the supplement stage: targets × repetitions of every results/<id>/plans/supplement-*.json
  const plans = join(study, 'plans');
  if (!existsSync(plans)) return 0;
  return readdirSync(plans)
    .filter((f) => f.startsWith('supplement-'))
    .map((f) => json<{ targets: unknown[]; runs: { repetitions: number }[] }>(join(plans, f)))
    .reduce((sum, p) => sum + p.targets.length * p.runs.reduce((s, r) => s + r.repetitions, 0), 0);
}

function diagnostics(study: string): { experiments: number; loadDriven: number; requests: number; interventionRuns: number; interventionRequests: number } {
  const results = walk(join(study, 'diag'), 'result.json').map((f) => json<{ kind: string; latencyMs?: unknown }>(f));
  let requests = 0;
  for (const file of walk(join(study, 'diag'), 'loadgen.json')) requests += json<{ totals: { requests: number } }>(file).totals.requests;
  const intervention = existsSync(join(study, 'diag-intervention')) ? readdirSync(join(study, 'diag-intervention')).filter((f) => f.endsWith('.loadgen.json')) : [];
  const interventionRequests = intervention.reduce((s, f) => s + json<{ totals: { requests: number } }>(join(study, 'diag-intervention', f)).totals.requests, 0);
  return { experiments: results.length, loadDriven: results.filter((r) => r.kind !== 'heap-config').length, requests, interventionRuns: intervention.length, interventionRequests };
}

const studies = positionals.map((dir) => {
  const main = Object.fromEntries(MAIN.map((env) => [env, countDir(join(dir, env))]));
  const auxiliary = Object.fromEntries(AUXILIARY.filter((a) => existsSync(join(dir, a))).map((a) => [a, countDir(join(dir, a))]));
  const mainTotal = Object.values(main).reduce(add, zero());
  const auxTotal = Object.values(auxiliary).reduce(add, zero());
  return { id: basename(dir), main, mainTotal, supplementaryRuns: supplementary(dir), auxiliary, auxTotal, harnessTotal: add(mainTotal, auxTotal), diagnostics: diagnostics(dir) };
});

const fmt = (n: number): string => n.toLocaleString('en-US');
const md: string[] = [
  '# Study statistics',
  '',
  'Generated by `bench/src/report/study-stats.ts` from raw records (run records, contract, equivalence and cold-start files). Definitions:',
  '',
  '- **Configuration** — one implementation × runtime × environment (e.g. `fastify@node24-docker`).',
  '- **Main runs** — load-harness runs of the primary Docker and native series, including the *supplementary* repetitions that the protocol adds automatically for unstable groups.',
  '- **Auxiliary runs** — load-harness runs of the ready-check, generator calibration, drift sentinels and load curves. They are reported separately and are not part of the main comparison tables.',
  '- **Harness runs** — main + auxiliary.',
  '- **Diagnostic experiments** — profiler, GC-tracing and heap-configuration experiments; **intervention runs** — runtime-flag experiments. Neither is part of any comparison table.',
  '- **Requests** — requests completed in measurement windows; warm-up requests are counted separately.',
  '- **Contract checks** — executed black-box tests (74 per configuration); **equivalence checks** — responses compared with the golden transcript (4,038 per configuration).',
  '',
  '| Study | Configurations | Main runs (of which supplementary) | Auxiliary runs | Harness runs | Requests in windows: main | auxiliary | Warm-up requests (main + aux) | Errors | Contract checks (configs passed) | Equivalence checks (configs passed) | Cold-start samples | Diagnostic experiments | Intervention runs |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
];
for (const s of studies) {
  md.push(`| ${s.id} | ${s.mainTotal.targets} | ${fmt(s.mainTotal.runs)} (${s.supplementaryRuns}) | ${fmt(s.auxTotal.runs)} | ${fmt(s.harnessTotal.runs)} | ${fmt(s.mainTotal.requests)} | ${fmt(s.auxTotal.requests)} | ${fmt(s.harnessTotal.warmupRequests)} | ${s.harnessTotal.errors} | ${fmt(s.mainTotal.contractChecks)} (${s.mainTotal.contractTargetsPassed}/${s.mainTotal.targets}) | ${fmt(s.mainTotal.equivalenceChecks)} (${s.mainTotal.equivalenceTargetsPassed}/${s.mainTotal.targets}) | ${fmt(s.mainTotal.coldStarts)} | ${s.diagnostics.experiments} (${s.diagnostics.loadDriven} load-driven) | ${s.diagnostics.interventionRuns} |`);
}
const total = studies.reduce((t, s) => ({
  configurations: t.configurations + s.mainTotal.targets,
  main: t.main + s.mainTotal.runs,
  supplementary: t.supplementary + s.supplementaryRuns,
  auxiliary: t.auxiliary + s.auxTotal.runs,
  harness: t.harness + s.harnessTotal.runs,
  requestsMain: t.requestsMain + s.mainTotal.requests,
  requestsAux: t.requestsAux + s.auxTotal.requests,
  warmup: t.warmup + s.harnessTotal.warmupRequests,
  errors: t.errors + s.harnessTotal.errors,
  contract: t.contract + s.mainTotal.contractChecks,
  equivalence: t.equivalence + s.mainTotal.equivalenceChecks,
  coldStarts: t.coldStarts + s.mainTotal.coldStarts,
  diagnostics: t.diagnostics + s.diagnostics.experiments,
  intervention: t.intervention + s.diagnostics.interventionRuns,
}), { configurations: 0, main: 0, supplementary: 0, auxiliary: 0, harness: 0, requestsMain: 0, requestsAux: 0, warmup: 0, errors: 0, contract: 0, equivalence: 0, coldStarts: 0, diagnostics: 0, intervention: 0 });
md.push(`| **Total** | **${total.configurations}** | **${fmt(total.main)}** (${total.supplementary}) | ${fmt(total.auxiliary)} | ${fmt(total.harness)} | **${fmt(total.requestsMain)}** | ${fmt(total.requestsAux)} | ${fmt(total.warmup)} | ${total.errors} | ${fmt(total.contract)} | ${fmt(total.equivalence)} | ${fmt(total.coldStarts)} | ${total.diagnostics} | ${total.intervention} |`, '');
md.push('Per environment (main series):', '', '| Study | Environment | Configurations | Runs | Requests in windows | Warm-up requests |', '|---|---|---|---|---|---|');
for (const s of studies) for (const [env, c] of Object.entries(s.main)) md.push(`| ${s.id} | ${env} | ${c.targets} | ${fmt(c.runs)} | ${fmt(c.requests)} | ${fmt(c.warmupRequests)} |`);
md.push('', 'Auxiliary runs:', '', '| Study | Stage | Configurations | Runs | Requests in windows |', '|---|---|---|---|---|');
for (const s of studies) for (const [stage, c] of Object.entries(s.auxiliary)) md.push(`| ${s.id} | ${stage} | ${c.targets} | ${fmt(c.runs)} | ${fmt(c.requests)} |`);
md.push('', 'Diagnostic experiments: requests issued by load-driven experiments and intervention runs are not included in any total above.', '', '| Study | Experiments | Load-driven | Requests | Intervention runs | Intervention requests |', '|---|---|---|---|---|---|');
for (const s of studies) md.push(`| ${s.id} | ${s.diagnostics.experiments} | ${s.diagnostics.loadDriven} | ${fmt(s.diagnostics.requests)} | ${s.diagnostics.interventionRuns} | ${fmt(s.diagnostics.interventionRequests)} |`);
writeFileSync(join(values.out, 'STATISTICS.md'), `${md.join('\n')}\n`);
writeFileSync(join(values.out, 'statistics.json'), `${JSON.stringify({ studies, total }, null, 1)}\n`);
process.stdout.write(`${md.slice(13, 16).join('\n')}\n`);
