/**
 * Focused comparison pages, generated from the summaries of both studies (single source of truth).
 *
 *   node bench/src/report/pages.ts --mac results/2026-12-01-m4max --amd results/2026-12-02-amd-ryzen --out comparisons
 *
 * Every page answers one engineering question with the measurements of both platforms, compares configurations
 * under identical conditions (same runtime, same environment) and states its limitations. Output contains no
 * timestamps, so regenerating it from unchanged data produces identical files.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  BACKENDS, CLASSES, CLASS_LABEL, LABEL, RT, coldStart, f, fi, find, median, pairedDots, readSummary, shortStudyLabel, tickRatio, signedPct, spearman,
  type Summary,
} from './lib.ts';

const { values } = parseArgs({ options: { mac: { type: 'string' }, amd: { type: 'string' }, out: { type: 'string' } } });
if (values.mac === undefined || values.amd === undefined || values.out === undefined) throw new Error('usage: pages.ts --mac <study> --amd <study> --out <dir>');
const OUT = resolve(values.out);
mkdirSync(join(OUT, 'charts'), { recursive: true });

interface Study {
  dir: string;
  id: string;
  label: string;
  short: string;
  nativeLabel: string;
  docker: Summary;
  native: Summary | null;
}
function load(dir: string, label: string, short: string, nativeLabel: string): Study {
  const docker = readSummary(join(dir, 'docker'));
  if (docker === null) throw new Error(`${dir}: no docker/summary.json`);
  return { dir, id: basename(resolve(dir)), label, short, nativeLabel, docker, native: readSummary(join(dir, 'native')) };
}
const STUDIES: Study[] = [
  load(values.mac, 'Apple M4 Max (ARM64, macOS + Docker Desktop)', 'Apple M4 Max', 'native macOS'),
  load(values.amd, 'AMD Ryzen 7 H 255 (x86-64, Linux KVM guest)', 'AMD Ryzen 7 H 255 (KVM)', 'native Linux'),
];
const PAIR = STUDIES as [Study, Study];
const rel = (path: string): string => relative(OUT, resolve(path)).split('\\').join('/');
const STATIC = STUDIES[1]?.docker.staticMetrics ?? STUDIES[0]?.docker.staticMetrics ?? [];
const THRESHOLD = 5;

const MIXED = 'mixed-closed-c64';
const OPEN5K = 'mixed-open-5k';
const OPEN70 = 'mixed-open-70pct';
const RUNTIME_ORDER = ['node24', 'node26', 'bun'];
const thr = (s: Summary | null, key: string, b: string, r: string): number | undefined => find(s, key, b, r)?.throughput.median;
const cpu = (s: Summary | null, b: string, r: string): number | undefined => find(s, OPEN5K, b, r)?.cpuPerRequestUs;
const change = (b?: number, a?: number): number | undefined => (a !== undefined && b !== undefined && a > 0 ? (b / a - 1) * 100 : undefined);
const runtimesOf = (b: string): string[] => RUNTIME_ORDER.filter((r) => STUDIES.every((s) => find(s.docker, MIXED, b, r) !== undefined));

/** One decimal below 10 % so that values near the ±5 % threshold are not ambiguous after rounding. */
const pctFine = (v: number | undefined): string => (v === undefined ? '—' : signedPct(v, Math.abs(v) < 10 ? 1 : 0));
function verdict(v: number | undefined, higherIsBetter: boolean, nameB: string): string {
  if (v === undefined) return '—';
  if (Math.abs(v) < THRESHOLD) return `${pctFine(v)} (within ±${THRESHOLD} %)`;
  const better = higherIsBetter ? v > 0 : v < 0;
  return `${pctFine(v)} (${nameB} ${better ? 'better' : 'worse'})`;
}

function footer(md: string[], targets: string[]): void {
  md.push('## Method, data and limitations', '');
  md.push(
    '- **Workload.** Order Lab, an in-memory JSON API with JWT auth, Zod validation and RFC 9457 errors; identical business logic in every implementation; one server process with 2 vCPUs and 1 GiB in Docker. See [methodology](../docs/methodology.md) and the [API contract](../docs/api-contract.md).',
    '- **Equivalence.** Before it was measured, every configuration passed 74/74 contract tests and returned equivalent responses (status, relevant headers and a hash of the canonical JSON body) for all 4,038 requests of the golden transcript.',
    `- **Interpretation threshold.** Differences below ±${THRESHOLD} % are treated as not distinguishable — a practical threshold derived from run-to-run variation, not a formal equivalence test. Endpoint classes are single repetitions; fixed-rate (5,000 req/s) results on AMD are single repetitions.`,
    '- **Platforms.** Apple M4 Max: Docker Desktop VM; native = macOS, a secondary view (in the calibration of the methodology pilot a trivial server reached only ≈ 47k req/s natively on this machine). AMD Ryzen 7 H 255: a KVM guest without host-level vCPU pinning (not bare metal); native = Linux on the same vCPUs as Docker. Absolute numbers of the two machines are not directly comparable — compare ratios.',
    '- **Scope.** CPU-bound and in-memory: no database, cache or external calls. With I/O the HTTP layer is a smaller share of the request time.',
    '',
  );
  md.push('Raw data:', '');
  for (const s of STUDIES) {
    const links = targets.flatMap((t) => [`[${t}-docker](${rel(join(s.dir, 'docker', 'runs', `${t}-docker`))}/)`]);
    md.push(`- ${s.short}: ${links.join(', ')}`);
  }
  md.push('', `Full reports: [Apple M4 Max](../results/${STUDIES[0]?.id}/REPORT.md) · [AMD Ryzen](../results/${STUDIES[1]?.id}/REPORT.md) · [cross-platform comparison](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) · [all comparisons](README.md)`, '');
  md.push('<sub>Generated by `bench/src/report/pages.ts` from the summary files of both studies; do not edit by hand.</sub>', '');
}

/* ------------------------------------------------------------------ pair pages */

interface PairSpec {
  slug: string;
  a: string;
  b: string;
  title: string;
  question: string;
  notes: string[];
  index: string;
}

const NOTES: Record<string, string> = {
  'node-http': 'node:http — a minimal hand-written HTTP layer (router, body reader, JSON writer, error handling) on Node.js\'s `node:http`; the baseline for Node.js frameworks. On Bun it runs on Bun\'s `node:http` compatibility layer.',
  'bun-serve': 'Bun.serve — Bun\'s native HTTP server with Web Request/Response and a `routes` table; the baseline on Bun.',
  uwebsockets: 'uWebSockets.js v20.72.0 — a native C++ HTTP server with a non-standard API, installed from a GitHub tag; not available on Bun.',
  'ultimate-express': 'ultimate-express 2.2.4 — an Express-compatible API on top of uWebSockets.js; it uses the same source files as the Express implementation; not available on Bun.',
  express: 'Express 5.3.0 (router 2.3.0) — middleware chain, `express.json` body parser per route, error-handling middleware.',
  fastify: 'Fastify 5.12.8 — encapsulated plugins, find-my-way router, `setValidatorCompiler` with the shared Zod schemas.',
  hono: 'Hono 4.13.23 — Web-standard API. On Node.js it runs through `@hono/node-server` 2.1.11 (Web Request/Response adapter, defaults incl. `autoCleanupIncoming: true`); on Bun it runs natively on `Bun.serve`.',
  elysia: 'Elysia 1.4.32 — Bun-first framework with ahead-of-time handler compilation; on Node.js it runs through `@elysiajs/node` 1.4.5 (srvx).',
  h3: 'h3 2.0.8 — Web-standard API on srvx (Node.js adapter on Node.js, `Bun.serve` on Bun); the request body is read via Web Request methods.',
  'nestjs-express': 'NestJS 12.6.3 with `@nestjs/platform-express` — the same NestJS application module as the other two NestJS variants.',
  'nestjs-fastify': 'NestJS 12.6.3 with `@nestjs/platform-fastify` — the same NestJS application module; routing and validation are done by NestJS.',
  'nestjs-node': 'NestJS 12.6.3 with `@nestjs/platform-node` (NodeAdapter, new in NestJS 12) — the same NestJS application module on bare `node:http`.',
};

const PAIRS: PairSpec[] = [
  { slug: 'express-vs-fastify', a: 'express', b: 'fastify', title: 'Express vs. Fastify', question: 'How much throughput and CPU does Fastify save compared with Express 5 — on Node.js 24, Node.js 26 and Bun?', notes: [], index: 'Node.js frameworks' },
  { slug: 'express-vs-hono', a: 'express', b: 'hono', title: 'Express vs. Hono', question: 'Is Hono a faster replacement for Express, and does the answer depend on the runtime?', notes: [], index: 'Node.js frameworks' },
  { slug: 'fastify-vs-hono', a: 'fastify', b: 'hono', title: 'Fastify vs. Hono', question: 'Fastify or Hono for a JSON API — which one costs less per request on Node.js and on Bun?', notes: [], index: 'Node.js frameworks' },
  { slug: 'fastify-vs-elysia', a: 'fastify', b: 'elysia', title: 'Fastify vs. Elysia', question: 'How does Bun-first Elysia compare with Fastify on Node.js and on Bun?', notes: [], index: 'Web-standard and Bun-first frameworks' },
  { slug: 'hono-vs-elysia', a: 'hono', b: 'elysia', title: 'Hono vs. Elysia', question: 'Hono or Elysia — which Web-standard framework is cheaper per request, and where?', notes: [], index: 'Web-standard and Bun-first frameworks' },
  { slug: 'bun-serve-vs-elysia', a: 'bun-serve', b: 'elysia', title: 'Bun.serve vs. Elysia', question: 'How close does Elysia come to raw Bun.serve?', notes: [], index: 'Web-standard and Bun-first frameworks' },
  { slug: 'bun-serve-vs-hono', a: 'bun-serve', b: 'hono', title: 'Bun.serve vs. Hono', question: 'What does Hono cost on top of raw Bun.serve?', notes: [], index: 'Web-standard and Bun-first frameworks' },
  { slug: 'nestjs-vs-fastify', a: 'fastify', b: 'nestjs-fastify', title: 'NestJS vs. Fastify', question: 'What does the NestJS layer cost on top of the same Fastify engine?', notes: ['For the cost of NestJS on its fastest adapter see [NestJS: Fastify adapter vs. NodeAdapter](nestjs-fastify-vs-node-adapter.md).'], index: 'NestJS' },
  { slug: 'nestjs-vs-express', a: 'express', b: 'nestjs-express', title: 'NestJS vs. Express', question: 'What does NestJS add on top of Express?', notes: [], index: 'NestJS' },
  { slug: 'nestjs-express-vs-fastify-adapter', a: 'nestjs-express', b: 'nestjs-fastify', title: 'NestJS: Express adapter vs. Fastify adapter', question: 'Is switching a NestJS application from the Express adapter to the Fastify adapter worth it?', notes: [], index: 'NestJS' },
  { slug: 'nestjs-fastify-vs-node-adapter', a: 'nestjs-fastify', b: 'nestjs-node', title: 'NestJS: Fastify adapter vs. NodeAdapter', question: 'Fastify adapter or the new NodeAdapter for NestJS 12?', notes: [], index: 'NestJS' },
  { slug: 'nestjs-express-vs-node-adapter', a: 'nestjs-express', b: 'nestjs-node', title: 'NestJS: Express adapter vs. NodeAdapter', question: 'How much does NestJS gain by moving from the Express adapter to NodeAdapter?', notes: [], index: 'NestJS' },
  { slug: 'uwebsockets-vs-node-http', a: 'node-http', b: 'uwebsockets', title: 'uWebSockets.js vs. node:http', question: 'How much faster is a native C++ HTTP server than a minimal layer on Node.js\'s `node:http`?', notes: [], index: 'Low-level servers' },
  { slug: 'ultimate-express-vs-express', a: 'express', b: 'ultimate-express', title: 'ultimate-express vs. Express', question: 'Is ultimate-express a drop-in speed-up for an Express application?', notes: ['ultimate-express showed bimodal throughput on Node.js 24 on both platforms (the least stable configuration of both studies) and a regression on Node.js 26 that correlates with more frequent mark-compact GC cycles; see the [AMD report § 8.3](../results/2026-12-02-amd-ryzen/REPORT.md#83-ultimate-express-slower-on-nodejs-26).'], index: 'Low-level servers' },
];

function pairPage(p: PairSpec): { summary: string } {
  const A = LABEL[p.a] as string;
  const B = LABEL[p.b] as string;
  const runtimes = RUNTIME_ORDER.filter((r) => runtimesOf(p.a).includes(r) && runtimesOf(p.b).includes(r));
  const md: string[] = [`# ${p.title}: throughput, CPU, latency and memory`, '', `**Question.** ${p.question}`, '',
    `Measured on two platforms — ${STUDIES.map((s) => s.label).join(' and ')} — with identical application code, on ${runtimes.map((r) => RT[r]).join(', ')}. Values compare **${B} with ${A}** on the same runtime and machine.`, ''];

  // short answer
  const changes: { s: Study; r: string; t?: number; c?: number }[] = [];
  for (const s of STUDIES) for (const r of runtimes) changes.push({ s, r, t: change(thr(s.docker, MIXED, p.b, r), thr(s.docker, MIXED, p.a, r)), c: change(cpu(s.docker, p.b, r), cpu(s.docker, p.a, r)) });
  const ts = changes.map((x) => x.t).filter((x): x is number => x !== undefined);
  const where = runtimes.length === 1 ? `on ${RT[runtimes[0] as string]} on both platforms` : 'on every runtime and on both platforms';
  const allAbove = ts.every((x) => x >= THRESHOLD);
  const allBelow = ts.every((x) => x <= -THRESHOLD);
  const allWithin = ts.every((x) => Math.abs(x) < THRESHOLD);
  let headline: string;
  if (allAbove) headline = `${B} delivers more throughput than ${A} ${where}: ${pctFine(Math.min(...ts))} to ${pctFine(Math.max(...ts))} (mixed workload, Docker).`;
  else if (allBelow) headline = `${B} delivers less throughput than ${A} ${where}: ${pctFine(Math.max(...ts))} to ${pctFine(Math.min(...ts))} (mixed workload, Docker).`;
  else if (ts.every((x) => x > 0) || ts.every((x) => x < 0)) {
    const n = ts.filter((x) => Math.abs(x) >= THRESHOLD).length;
    headline = `${B} has ${ts[0]! > 0 ? 'higher' : 'lower'} median throughput than ${A} ${where} (${pctFine(Math.min(...ts))} to ${pctFine(Math.max(...ts))}), but ${n === 0 ? 'none of the differences exceeds' : `only ${n} of ${ts.length} differences exceed`} the ±${THRESHOLD} % interpretation threshold (mixed workload, Docker).`;
  } else if (allWithin) headline = `${B} and ${A} are within ±${THRESHOLD} % of each other ${where} (mixed workload, Docker): not distinguishable with this design.`;
  else headline = `The answer depends on the runtime: ${runtimes.map((r) => `${RT[r]} ${STUDIES.map((s) => pctFine(changes.find((x) => x.s === s && x.r === r)?.t)).join(' / ')}`).join('; ')} (${STUDIES.map((s) => s.short).join(' / ')}; mixed workload, Docker).`;
  md.push('## Short answer', '', `- ${headline}`);
  const perRuntime = (value: (s: Study, r: string) => number | undefined): string =>
    `${runtimes.map((r) => `${RT[r]} ${STUDIES.map((s) => pctFine(value(s, r))).join(' / ')}`).join('; ')} (${STUDIES.map((s) => s.short).join(' / ')})`;
  md.push(`- Server CPU per request at an equal 5,000 req/s, ${B} relative to ${A} (negative = cheaper): ${perRuntime((s, r) => change(cpu(s.docker, p.b, r), cpu(s.docker, p.a, r)))}.`);
  md.push(`- Writes (POST /orders, closed model, 1 repetition), ${B} relative to ${A}: ${perRuntime((s, r) => change(thr(s.docker, 'orders-write-closed-c64', p.b, r), thr(s.docker, 'orders-write-closed-c64', p.a, r)))}.`);
  md.push('');

  // at a glance
  md.push('## Mixed workload (Docker)', '', `Closed model, 64 connections, median of repetitions (CV in parentheses); CPU and latency at an equal open-model load of 5,000 req/s.`, '');
  const rows: string[][] = [];
  for (const s of STUDIES) for (const r of runtimes) {
    const ra = find(s.docker, MIXED, p.a, r);
    const rb = find(s.docker, MIXED, p.b, r);
    const oa = find(s.docker, OPEN5K, p.a, r);
    const ob = find(s.docker, OPEN5K, p.b, r);
    rows.push([s.short, RT[r] as string, `${fi(ra?.throughput.median)} (${f(ra?.throughput.cvPercent, 1)} %)`, `${fi(rb?.throughput.median)} (${f(rb?.throughput.cvPercent, 1)} %)`,
      verdict(change(rb?.throughput.median, ra?.throughput.median), true, B), `${f(oa?.cpuPerRequestUs)} / ${f(ob?.cpuPerRequestUs)}`, verdict(change(ob?.cpuPerRequestUs, oa?.cpuPerRequestUs), false, B),
      `${f(oa?.latencyMs.p99, 2)} / ${f(ob?.latencyMs.p99, 2)}`]);
  }
  pushTable(md, ['Platform', 'Runtime', `${A}, req/s`, `${B}, req/s`, `${B} vs. ${A}`, `CPU µs/request (${A} / ${B})`, 'CPU change', `p99 @5k, ms (${A} / ${B})`], rows);

  // chart: relative profile on the primary runtime
  const primary = runtimes.includes('node24') ? 'node24' : runtimes[0] ?? 'bun';
  const metrics: { label: string; value: (s: Study) => number | undefined }[] = [
    { label: 'throughput, mixed', value: (s) => ratioOf(thr(s.docker, MIXED, p.b, primary), thr(s.docker, MIXED, p.a, primary)) },
    { label: 'throughput, orders write', value: (s) => ratioOf(thr(s.docker, 'orders-write-closed-c64', p.b, primary), thr(s.docker, 'orders-write-closed-c64', p.a, primary)) },
    { label: 'throughput, health', value: (s) => ratioOf(thr(s.docker, 'health-closed-c64', p.b, primary), thr(s.docker, 'health-closed-c64', p.a, primary)) },
    { label: 'CPU efficiency @5k', value: (s) => ratioOf(cpu(s.docker, p.a, primary), cpu(s.docker, p.b, primary)) },
    { label: 'p99 latency @5k', value: (s) => ratioOf(find(s.docker, OPEN5K, p.a, primary)?.latencyMs.p99, find(s.docker, OPEN5K, p.b, primary)?.latencyMs.p99) },
    { label: 'peak RSS', value: (s) => ratioOf(find(s.docker, MIXED, p.a, primary)?.rssPeakMiB, find(s.docker, MIXED, p.b, primary)?.rssPeakMiB) },
    { label: 'cold start', value: (s) => ratioOf(coldStart(s.docker, p.a, primary)?.startupWallMsMedian, coldStart(s.docker, p.b, primary)?.startupWallMsMedian) },
  ];
  writeFileSync(join(OUT, 'charts', `${p.slug}.svg`), `${pairedDots({
    title: `${B} relative to ${A} on ${RT[primary]} (Docker)`,
    subtitle: `Each ratio is oriented so that above ×1.00 ${B} is better (more throughput; less CPU, latency, memory or start time) and below ×1.00 ${A} is better.`,
    axisLabel: `${B} / ${A}, oriented so that higher is better for ${B}`,
    rows: metrics.map((m) => ({ label: m.label, a: m.value(PAIR[0]), b: m.value(PAIR[1]) })),
    names: { full: [PAIR[0].short, PAIR[1].short], short: [shortStudyLabel(PAIR[0].id), shortStudyLabel(PAIR[1].id)] },
    better: 'none', baseline: 1, baselineLabel: 'equal = ×1.00', format: (v) => `×${f(v, 2)}`, tickFormat: tickRatio,
    notes: [`Data: docker/summary.json of results/${PAIR[0].id} and results/${PAIR[1].id}; chart generated by bench/src/report/pages.ts.`],
  })}\n`);
  md.push(`![${B} relative to ${A}](charts/${p.slug}.svg)`, '');

  // endpoint classes
  md.push('## Endpoint classes (Docker, closed model, 1 repetition)', '', `${B} throughput as a share of ${A} on the same runtime; 1.00 = equal.`, '');
  const crow: string[][] = [];
  for (const s of STUDIES) for (const r of runtimes) crow.push([s.short, RT[r] as string, ...CLASSES.map((k) => f(ratioOf(thr(s.docker, k, p.b, r), thr(s.docker, k, p.a, r)), 2))]);
  pushTable(md, ['Platform', 'Runtime', ...CLASSES.map((k) => CLASS_LABEL[k] as string)], crow);

  // latency
  md.push('## Latency (Docker, open model)', '', 'From the intended send time (coordinated-omission corrected). 70 % = 70 % of each configuration\'s own closed-model maximum, so the absolute rates differ; tails at 70 % are noisy and are compared only for large differences.', '');
  const lrow: string[][] = [];
  for (const s of STUDIES) for (const r of runtimes) {
    const l = (b: string, k: string): string => {
      const row = find(s.docker, k, b, r);
      return k === OPEN5K ? `${f(row?.latencyMs.p50, 2)} / ${f(row?.latencyMs.p99, 2)} / ${f(row?.latencyMs.p999, 2)}` : `${f(row?.latencyMs.p99, 2)} / ${f(row?.latencyMs.p999, 2)}`;
    };
    lrow.push([s.short, RT[r] as string, l(p.a, OPEN5K), l(p.b, OPEN5K), l(p.a, OPEN70), l(p.b, OPEN70)]);
  }
  pushTable(md, ['Platform', 'Runtime', `${A} @5k p50 / p99 / p99.9, ms`, `${B} @5k`, `${A} @70 % p99 / p99.9, ms`, `${B} @70 %`], lrow);

  // memory and cold start
  md.push('## Memory and cold start (Docker, 1 GiB limit)', '');
  const mrow: string[][] = [];
  for (const s of STUDIES) for (const r of runtimes) {
    const ca = coldStart(s.docker, p.a, r);
    const cb = coldStart(s.docker, p.b, r);
    mrow.push([s.short, RT[r] as string, `${f(ca?.idleRssMiBMedian, 0)} / ${f(cb?.idleRssMiBMedian, 0)}`, `${f(find(s.docker, MIXED, p.a, r)?.rssPeakMiB, 0)} / ${f(find(s.docker, MIXED, p.b, r)?.rssPeakMiB, 0)}`,
      `${fi(ca?.startupWallMsMedian)} / ${fi(cb?.startupWallMsMedian)}`]);
  }
  pushTable(md, ['Platform', 'Runtime', `Idle RSS, MiB (${A} / ${B})`, 'Peak RSS, MiB', 'Container start to first 200, ms'], mrow);

  // native
  const nrows: string[][] = [];
  for (const s of STUDIES) for (const r of ['node24', 'bun']) {
    const na = find(s.native, MIXED, p.a, r);
    const nb = find(s.native, MIXED, p.b, r);
    if (na === undefined || nb === undefined) continue;
    nrows.push([s.short, s.nativeLabel, RT[r] as string, fi(na.throughput.median), fi(nb.throughput.median), verdict(change(nb.throughput.median, na.throughput.median), true, B),
      verdict(change(thr(s.native, 'orders-write-closed-c64', p.b, r), thr(s.native, 'orders-write-closed-c64', p.a, r)), true, B)]);
  }
  if (nrows.length > 0) {
    md.push('## Native processes (no container)', '', 'On the M4 Max, native macOS runs are slower than Docker Desktop and the differences between implementations are compressed, consistent with a fixed per-request cost of the native macOS network path in this setup. On Linux, native and Docker run on the same vCPUs.', '');
    pushTable(md, ['Platform', 'Environment', 'Runtime', `${A}, req/s`, `${B}, req/s`, `${B} vs. ${A} (mixed)`, 'orders write'], nrows);
  }

  // footprint
  const st = (b: string) => STATIC.find((m) => m.backend === b) as unknown as { loc: Record<string, { code: number }>; dependencies: { direct: string[]; installedPackages: number; productionInstallBytes?: number } } | undefined;
  const fp = (b: string): string[] => {
    const m = st(b);
    if (m === undefined) return ['—', '—', '—', '—'];
    const loc = m.loc['nestjsSharedApp'] !== undefined ? `${m.loc['framework']?.code} + ${m.loc['nestjsSharedApp']?.code} shared` : String(m.loc['framework']?.code);
    return [loc, m.dependencies.direct.join(', ') || 'none', String(m.dependencies.installedPackages), f((m.dependencies.productionInstallBytes ?? 0) / 2 ** 20, 1)];
  };
  md.push('## Implementation footprint', '', 'Lines of code of the HTTP layer (the business logic is shared), direct dependencies, installed packages and production install size.', '');
  pushTable(md, ['Implementation', 'HTTP-layer LOC', 'Direct dependencies', 'Installed packages', 'Production install, MiB'], [[A, ...fp(p.a)], [B, ...fp(p.b)]]);

  // context
  md.push('## Context', '', `- ${NOTES[p.a]}`, `- ${NOTES[p.b]}`, ...p.notes.map((n) => `- ${n}`), '');
  footer(md, runtimes.flatMap((r) => [`${p.a}@${r}`, `${p.b}@${r}`]));
  writeFileSync(join(OUT, `${p.slug}.md`), `${md.join('\n').trimEnd()}\n`);
  const mixedTs = STUDIES.map((s) => runtimes.map((r) => signedPct(change(thr(s.docker, MIXED, p.b, r), thr(s.docker, MIXED, p.a, r)))).join(' / '));
  return { summary: `${B} vs. ${A}, mixed throughput (${runtimes.map((r) => RT[r]).join(' / ')}): ${STUDIES.map((s, i) => `${s.short} ${mixedTs[i]}`).join('; ')}` };
}

function ratioOf(b: number | undefined, a: number | undefined): number | undefined {
  return a !== undefined && b !== undefined && a > 0 ? b / a : undefined;
}
function pushTable(md: string[], headers: string[], rows: string[][]): void {
  md.push(`| ${headers.join(' | ')} |`, `|${headers.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`), '');
}

/* ------------------------------------------------------------------ runtime pages */

function runtimePage(slug: string, title: string, question: string, target: 'node26' | 'bun', chart: string): string {
  const md: string[] = [`# ${title}: the same code on two runtimes`, '', `**Question.** ${question}`, '',
    `Every implementation runs identical application code on ${RT.node24} and ${RT[target]}; the ratio isolates the runtime. Docker, mixed workload.`, ''];
  const impls = BACKENDS.filter((b) => STUDIES.every((s) => find(s.docker, MIXED, b, 'node24') && find(s.docker, MIXED, b, target)));
  const tRatios = STUDIES.map((s) => impls.map((b) => ratioOf(thr(s.docker, MIXED, b, target), thr(s.docker, MIXED, b, 'node24')) ?? Number.NaN));
  const cRatios = STUDIES.map((s) => impls.map((b) => ratioOf(cpu(s.docker, b, target), cpu(s.docker, b, 'node24')) ?? Number.NaN));
  md.push('## Short answer', '');
  STUDIES.forEach((s, i) => md.push(`- ${s.short}: ${RT[target]} / ${RT.node24} throughput ×${f(Math.min(...(tRatios[i] as number[])), 2)} … ×${f(Math.max(...(tRatios[i] as number[])), 2)} (median ×${f(median(tRatios[i] as number[]), 2)}); CPU per request ×${f(Math.min(...(cRatios[i] as number[])), 2)} … ×${f(Math.max(...(cRatios[i] as number[])), 2)}.`));
  if (target === 'bun') md.push('- The gain depends more on the framework than on the platform: code on Bun\'s `node:http` compatibility layer gains ×1.2–1.3, Web-standard frameworks on native `Bun.serve` ×1.6–1.8.');
  else md.push('- Node.js 26 is slightly faster for almost every implementation (for half of them within the ±5 % threshold); ultimate-express is the exception on both platforms. Peak RSS of Node.js 26 is lower for all 11 implementations on both platforms.');
  md.push('', `![${RT[target]} vs. ${RT.node24}](../results/comparison-m4max-vs-amd-ryzen/charts/${chart})`, '');
  const rows = impls.map((b, k) => [LABEL[b] as string, ...STUDIES.flatMap((s, i) => [`×${f(tRatios[i]?.[k], 2)}`, `×${f(cRatios[i]?.[k], 2)}`,
    `×${f(ratioOf(find(s.docker, MIXED, b, target)?.rssPeakMiB, find(s.docker, MIXED, b, 'node24')?.rssPeakMiB), 2)}`,
    `×${f(ratioOf(coldStart(s.docker, b, target)?.startupWallMsMedian, coldStart(s.docker, b, 'node24')?.startupWallMsMedian), 2)}`])]);
  md.push(`## Ratios ${RT[target]} / ${RT.node24} (Docker)`, '');
  pushTable(md, ['Implementation', ...STUDIES.flatMap((s) => [`${s.short}: throughput`, 'CPU/request', 'peak RSS', 'cold start'])], rows);
  if (target === 'bun') {
    const nrows: string[][] = [];
    for (const s of STUDIES) for (const b of BACKENDS) {
      const r = ratioOf(thr(s.native, MIXED, b, 'bun'), thr(s.native, MIXED, b, 'node24'));
      if (r !== undefined) nrows.push([s.short, s.nativeLabel, LABEL[b] as string, `×${f(r, 2)}`]);
    }
    md.push('## Native processes', '');
    pushTable(md, ['Platform', 'Environment', 'Implementation', 'Bun / Node.js 24, mixed'], nrows);
  }
  footer(md, impls.flatMap((b) => [`${b}@node24`, `${b}@${target}`]).slice(0, 6));
  writeFileSync(join(OUT, `${slug}.md`), `${md.join('\n').trimEnd()}\n`);
  return STUDIES.map((s, i) => `${s.short} ×${f(Math.min(...(tRatios[i] as number[])), 2)}–${f(Math.max(...(tRatios[i] as number[])), 2)}`).join('; ');
}

/* ------------------------------------------------------------------ environment and platform pages */

function dockerNativePage(): string {
  const md: string[] = ['# Docker vs. native: what a container costs on macOS and on Linux', '', '**Question.** How much throughput does running the server in a Docker container cost compared with a native process?', ''];
  const rows: string[][] = [];
  const perStudy: number[][] = STUDIES.map(() => []);
  STUDIES.forEach((s, i) => {
    for (const b of BACKENDS) for (const r of ['node24', 'bun']) {
      const n = thr(s.native, MIXED, b, r);
      const d = thr(s.docker, MIXED, b, r);
      if (n === undefined || d === undefined) continue;
      perStudy[i]?.push(n / d);
      rows.push([s.short, `${LABEL[b]} @ ${RT[r]}`, fi(d), fi(n), `×${f(n / d, 2)}`, s.id.includes('amd') ? `×${f(ratioOf(thr(s.native, 'health-closed-c64', b, r), thr(s.docker, 'health-closed-c64', b, r)), 2)}` : '—']);
    }
  });
  md.push('## Short answer', '', ...STUDIES.map((s, i) => `- ${s.short} (${s.nativeLabel}): native / Docker ×${f(Math.min(...(perStudy[i] as number[])), 2)} … ×${f(Math.max(...(perStudy[i] as number[])), 2)} (mixed).`),
    '- The sign differs between the platforms. On macOS the native path goes through the macOS network stack — in the calibration of the methodology pilot a trivial single-process server reached only ≈ 47k req/s there, an observed limit of that setup rather than of macOS in general — while Docker Desktop runs Linux in a VM; on Linux native and Docker share the kernel and the vCPUs.',
    '- On Linux the difference combines the container network path (veth/bridge), the 1 GiB memory limit (V8 heap sizing), cgroup accounting and the placement of the load generator — it is not a pure "cost of containerisation". Without a memory limit Node.js uses 1.5–2.3× more RSS.', '',
    '![Docker vs. native](../results/comparison-m4max-vs-amd-ryzen/charts/docker-vs-native.svg)', '', '## All configurations measured in both environments', '');
  pushTable(md, ['Platform', 'Configuration', 'Docker req/s', 'Native req/s', 'Native / Docker (mixed)', 'Native / Docker (health)'], rows);
  footer(md, ['node-http@node24', 'bun-serve@bun']);
  writeFileSync(join(OUT, 'docker-vs-native.md'), `${md.join('\n').trimEnd()}\n`);
  return STUDIES.map((s, i) => `${s.short} ×${f(Math.min(...(perStudy[i] as number[])), 2)}–${f(Math.max(...(perStudy[i] as number[])), 2)}`).join('; ');
}

function platformPage(): string {
  const [a, b] = STUDIES as [Study, Study];
  const configs = BACKENDS.flatMap((x) => RUNTIME_ORDER.filter((r) => find(a.docker, MIXED, x, r) && find(b.docker, MIXED, x, r)).map((r) => ({ b: x, r })));
  const ta = configs.map((c) => thr(a.docker, MIXED, c.b, c.r) ?? 0);
  const tb = configs.map((c) => thr(b.docker, MIXED, c.b, c.r) ?? 0);
  const rho = spearman(ta, tb);
  const ratios = configs.map((c, i) => (tb[i] as number) / (ta[i] as number));
  const md: string[] = ['# Apple M4 Max vs. AMD Ryzen 7 H 255: do backend benchmark results transfer between ARM64 and x86-64?', '',
    '**Question.** If a framework or runtime is faster on one machine, is it faster on another? What changes and what stays?', '',
    '## Short answer', '',
    `- The order is stable: Spearman ρ = ${f(rho, 2)} over ${configs.length} Docker configurations (mixed workload).`,
    `- The absolute level differs: the KVM guest on the Ryzen 7 H 255 delivers ×${f(median(ratios), 2)} of the M4 Max throughput (×${f(Math.min(...ratios), 2)} … ×${f(Math.max(...ratios), 2)}).`,
    '- Native HTTP stacks (uWebSockets.js, Bun.serve) lose less on the x86 guest, JavaScript-heavy layers (NestJS, Web-standard frameworks on Node.js) lose more.',
    '- Memory is almost platform-independent; cold start is about 2× slower on the x86 guest.',
    '- The AMD machine is a KVM guest without host-level vCPU pinning, not bare metal; differences cannot be attributed to the CPUs alone.', '',
    '![Rank stability](../results/comparison-m4max-vs-amd-ryzen/charts/rank-stability.svg)', '',
    '![Throughput relative to node:http](../results/comparison-m4max-vs-amd-ryzen/charts/throughput-normalized.svg)', '',
    '## Throughput ratio per configuration', ''];
  pushTable(md, ['Configuration', `${a.short}, req/s`, `${b.short}, req/s`, `${b.short} / ${a.short}`], configs.map((c, i) => [`${LABEL[c.b]} @ ${RT[c.r]}`, fi(ta[i]), fi(tb[i]), `×${f(ratios[i], 2)}`]));
  md.push('Full analysis: [cross-platform report](../results/comparison-m4max-vs-amd-ryzen/REPORT.md) and [generated tables](../results/comparison-m4max-vs-amd-ryzen/tables.md).', '');
  footer(md, ['node-http@node24', 'uwebsockets@node24', 'bun-serve@bun']);
  writeFileSync(join(OUT, 'apple-m4-max-vs-amd-ryzen.md'), `${md.join('\n').trimEnd()}\n`);
  return `ρ = ${f(rho, 2)}; ${b.short} / ${a.short} ×${f(median(ratios), 2)} (median)`;
}

function matrixPage(): void {
  const md: string[] = ['# All implementations compared: pairwise throughput matrix', '',
    'Each cell is **row / column** median throughput (Docker, mixed workload, closed model) on the same runtime and machine: 1.25 means the row implementation delivers 25 % more requests per second than the column implementation. Cells within ±5 % (0.95–1.05) are not distinguishable with this design. For CPU, latency, memory and context see the focused pages in the [index](README.md).', ''];
  for (const s of STUDIES) {
    md.push(`## ${s.label}`, '');
    for (const r of RUNTIME_ORDER) {
      const impls = BACKENDS.filter((b) => find(s.docker, MIXED, b, r)).sort((x, y) => (thr(s.docker, MIXED, y, r) ?? 0) - (thr(s.docker, MIXED, x, r) ?? 0));
      md.push(`### ${RT[r]} (${s.short})`, '');
      pushTable(md, ['row / column', ...impls.map((b) => LABEL[b] as string)], impls.map((row) => [`**${LABEL[row]}** (${fi(thr(s.docker, MIXED, row, r))} req/s)`,
        ...impls.map((col) => (row === col ? '—' : f(ratioOf(thr(s.docker, MIXED, row, r), thr(s.docker, MIXED, col, r)), 2)))]));
    }
  }
  md.push('<sub>Generated by `bench/src/report/pages.ts`; do not edit by hand.</sub>', '');
  writeFileSync(join(OUT, 'framework-matrix.md'), `${md.join('\n').trimEnd()}\n`);
}

/* ------------------------------------------------------------------ index */

const groups = new Map<string, string[]>();
const add = (group: string, line: string): void => {
  groups.set(group, [...(groups.get(group) ?? []), line]);
};
add('Runtimes', `- [Node.js vs. Bun](node-vs-bun.md) — Bun / Node.js 24 throughput: ${runtimePage('node-vs-bun', 'Node.js vs. Bun', 'How much faster is Bun than Node.js 24 on identical backend code, and for which frameworks?', 'bun', 'bun-vs-node24.svg')}`);
add('Runtimes', `- [Node.js 24 vs. Node.js 26](node24-vs-node26.md) — Node.js 26 / 24 throughput: ${runtimePage('node24-vs-node26', 'Node.js 24 vs. Node.js 26', 'Is Node.js 26 faster than Node.js 24 for HTTP backends?', 'node26', 'node26-vs-node24.svg')}`);
for (const p of PAIRS) add(p.index, `- [${p.title}](${p.slug}.md) — ${pairPage(p).summary}`);
add('Environment and platforms', `- [Docker vs. native](docker-vs-native.md) — native / Docker: ${dockerNativePage()}`);
add('Environment and platforms', `- [Apple M4 Max vs. AMD Ryzen 7 H 255](apple-m4-max-vs-amd-ryzen.md) — ${platformPage()}`);
matrixPage();
add('All pairs', '- [Pairwise throughput matrix of all implementations](framework-matrix.md) — every implementation against every other, per runtime and platform');

const index: string[] = ['# Focused comparisons', '',
  'Each page answers one engineering question with the measurements of both platforms (Apple M4 Max and AMD Ryzen 7 H 255), compares configurations under identical conditions and states its limitations. Pairs are compared on the same runtime and in the same environment; runtime effects are covered separately. Throughput summaries below are for the mixed workload in Docker, in the order of the runtimes listed on each page.', ''];
for (const group of ['Runtimes', 'Node.js frameworks', 'Web-standard and Bun-first frameworks', 'NestJS', 'Low-level servers', 'Environment and platforms', 'All pairs']) {
  const lines = groups.get(group);
  if (lines === undefined) continue;
  index.push(`## ${group}`, '', ...lines, '');
}
index.push('Method: [docs/methodology.md](../docs/methodology.md) · Statistics: [results/STATISTICS.md](../results/STATISTICS.md) · Reports: [Apple M4 Max](../results/2026-12-01-m4max/REPORT.md), [AMD Ryzen](../results/2026-12-02-amd-ryzen/REPORT.md), [cross-platform](../results/comparison-m4max-vs-amd-ryzen/REPORT.md)', '',
  '<sub>Generated by `bench/src/report/pages.ts`; do not edit by hand.</sub>', '');
writeFileSync(join(OUT, 'README.md'), `${index.join('\n').trimEnd()}\n`);
process.stdout.write(`pages written to ${relative(process.cwd(), OUT)}: ${PAIRS.length + 5} pages + index\n`);
