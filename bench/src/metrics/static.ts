/**
 * Objective, non-runtime metrics per backend.
 *
 *   node bench/src/metrics/static.ts --backend <key>|all [--out results/<run-id>]
 *
 * - LOC: non-blank, non-comment lines of the framework-specific code (backend-x/src, plus nestjs-app/src for
 *   the NestJS variants, reported separately) vs. the shared domain code
 * - dependencies:
 *     direct      — the backend's own production dependencies (workspace packages excluded)
 *     framework   — unique packages reachable from the direct dependencies (`pnpm list --prod`)
 *     installed   — unique name@version actually present in the production deployment (`pnpm deploy --prod`,
 *                   includes the shared package's dependencies and auto-installed peers): the ground truth
 * - production install size of that deployment (regular files, symlinks not followed)
 * - Docker image size per supported runtime, and the application's share on top of the base image
 * - TypeScript build time of the backend (median of 5; shared is prebuilt and not deleted)
 */
import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { BACKENDS, ROOT, RUNTIMES, serverImage, type BackendSpec } from '../harness/config.ts';
import { median, run, tryRun } from '../harness/proc.ts';

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx|js|mjs)$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : [];
  });
}

/** Counts code lines: excludes blank lines and lines that contain only comments. */
export function countLoc(dir: string): { files: number; code: number; comments: number; blank: number } {
  let code = 0;
  let comments = 0;
  let blank = 0;
  const files = sourceFiles(dir);
  for (const file of files) {
    let inBlock = false;
    for (const raw of readFileSync(file, 'utf8').split('\n')) {
      const line = raw.trim();
      if (line === '') blank++;
      else if (inBlock) {
        comments++;
        if (line.includes('*/')) inBlock = false;
      } else if (line.startsWith('//')) comments++;
      else if (line.startsWith('/*')) {
        comments++;
        inBlock = !line.includes('*/');
      } else code++;
    }
  }
  return { files: files.length, code, comments, blank };
}

/** Bytes of regular files; symlinks (pnpm's top-level links into .pnpm) are not followed, so nothing is counted twice. */
function directorySize(path: string): number {
  const stats = lstatSync(path, { throwIfNoEntry: false });
  if (stats === undefined || stats.isSymbolicLink()) return 0;
  if (!stats.isDirectory()) return stats.size;
  return readdirSync(path).reduce((sum, name) => sum + directorySize(join(path, name)), 0);
}

interface PnpmNode {
  version: string;
  dependencies?: Record<string, PnpmNode>;
}

async function frameworkDependencies(spec: BackendSpec) {
  const [tree] = JSON.parse(await run('pnpm', ['--filter', spec.dir, 'list', '--prod', '--depth', 'Infinity', '--json'], { cwd: ROOT })) as {
    dependencies?: Record<string, PnpmNode>;
  }[];
  const direct = Object.entries(tree?.dependencies ?? {}).filter(([name]) => !name.startsWith('@nbb/'));
  const unique = new Set<string>();
  const visit = (deps: [string, PnpmNode][]) => {
    for (const [name, node] of deps) {
      const key = `${name}@${node.version}`;
      if (unique.has(key)) continue;
      unique.add(key);
      visit(Object.entries(node.dependencies ?? {}));
    }
  };
  visit(direct);
  return { direct: direct.map(([name, node]) => `${name}@${node.version}`), frameworkTransitive: unique.size };
}

/** `.pnpm/<name>@<version>[_peers]` directory → `name@version`. */
function parseStoreEntry(entry: string): string | null {
  if (entry === 'node_modules' || entry.startsWith('lock') || entry.startsWith('@nbb+')) return null;
  const at = entry.indexOf('@', entry.startsWith('@') ? 1 : 0);
  if (at === -1) return null;
  const name = entry.slice(0, at).replace('+', '/');
  const version = entry.slice(at + 1).split('_')[0] ?? '';
  return `${name}@${version.length > 40 ? `${version.slice(0, 40)}…` : version}`;
}

async function deployment(spec: BackendSpec) {
  const dir = mkdtempSync(join(tmpdir(), 'nbb-deploy-'));
  try {
    await run('pnpm', ['--filter', spec.dir, '--prod', 'deploy', join(dir, 'out')], { cwd: ROOT });
    const store = join(dir, 'out', 'node_modules', '.pnpm');
    const installed = [...new Set(readdirSync(store).map(parseStoreEntry).filter((entry): entry is string => entry !== null))].sort();
    return { installedPackages: installed.length, packages: installed, productionInstallBytes: directorySize(join(dir, 'out', 'node_modules')) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function buildMs(spec: BackendSpec): Promise<number[]> {
  const tsc = join(ROOT, 'node_modules/.bin/tsc');
  const timings: number[] = [];
  for (let attempt = 0; attempt < 5; attempt++) {
    rmSync(join(ROOT, spec.dir, 'dist'), { recursive: true, force: true });
    const started = performance.now();
    await run(tsc, ['-b', spec.dir], { cwd: ROOT });
    timings.push(performance.now() - started);
  }
  return timings;
}

async function images(key: string, spec: BackendSpec) {
  const result: Record<string, unknown> = {};
  for (const runtime of spec.docker) {
    const image = serverImage(key, runtime);
    const size = Number(await tryRun('docker', ['image', 'inspect', '-f', '{{.Size}}', image]));
    const baseImage = RUNTIMES[runtime].dockerImage;
    // BuildKit may resolve the base without storing it locally; pull it so its size is comparable.
    if ((await tryRun('docker', ['image', 'inspect', baseImage])) === null) await run('docker', ['pull', '-q', baseImage]);
    const base = Number(await tryRun('docker', ['image', 'inspect', '-f', '{{.Size}}', baseImage]));
    if (Number.isFinite(size) && size > 0) result[runtime] = { image, bytes: size, baseBytes: base, appBytes: size - base };
  }
  return result;
}

export async function staticMetrics(key: string) {
  const spec = BACKENDS[key];
  if (spec === undefined) throw new Error(`unknown backend ${key}`);
  const timings = await buildMs(spec);
  const isNest = key.startsWith('nestjs-');
  return {
    backend: key,
    framework: spec.framework,
    measuredAt: new Date().toISOString(),
    loc: {
      framework: countLoc(join(ROOT, spec.dir, 'src')),
      ...(isNest ? { nestjsSharedApp: countLoc(join(ROOT, 'nestjs-app/src')) } : {}),
      shared: countLoc(join(ROOT, 'shared/src')),
    },
    dependencies: { ...(await frameworkDependencies(spec)), ...(await deployment(spec)) },
    dockerImages: await images(key, spec),
    buildMs: { median: median(timings), samples: timings, compiler: (await run(join(ROOT, 'node_modules/.bin/tsc'), ['-v'])).trim() },
  };
}

const { values } = parseArgs({ options: { backend: { type: 'string', default: 'all' }, out: { type: 'string' } } });
const keys = values.backend === 'all' ? Object.keys(BACKENDS) : values.backend.split(',');
for (const key of keys) {
  const metrics = await staticMetrics(key);
  const json = `${JSON.stringify(metrics, null, 1)}\n`;
  if (values.out !== undefined) {
    mkdirSync(join(ROOT, values.out, 'static'), { recursive: true });
    writeFileSync(join(ROOT, values.out, 'static', `${key}.json`), json);
  }
  const d = metrics.dependencies;
  process.stdout.write(
    `${key.padEnd(18)} LOC ${metrics.loc.framework.code}${'nestjsSharedApp' in metrics.loc ? `+${metrics.loc.nestjsSharedApp?.code} (shared Nest app)` : ''}` +
      `  direct ${d.direct.length}  framework-transitive ${d.frameworkTransitive}  installed ${d.installedPackages}` +
      `  install ${(d.productionInstallBytes / 2 ** 20).toFixed(1)} MiB  build ${metrics.buildMs.median.toFixed(0)} ms\n`,
  );
}
