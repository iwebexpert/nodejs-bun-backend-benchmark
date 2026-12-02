/**
 * Shared helpers of the report generators: data access, formatting, statistics and the SVG charts of the study
 * analyses, the cross-study report and the comparison pages (one visual system, described in the SVG section).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Row {
  runKey: string;
  target: string;
  runtime: string;
  env: string;
  repetitions: number;
  rate: number | null;
  throughput: { median: number; cvPercent: number | null };
  latencyMs: { p50: number; p90: number; p95: number; p99: number; p999: number; max: number };
  p99CvPercent: number | null;
  cpuPerRequestUs: number;
  serverCores: number;
  rssIdleMiB: number;
  rssPeakMiB: number;
  rssPostMiB: number;
  generatorMaxElu: number | null;
  generatorLagP99Ms: number | null;
  driftWorstPercent: number;
  errorRateMax: number;
  hostStealMaxPercent?: number | null;
  endpoints: Record<string, { p50: number; p99: number }>;
}
export interface ColdStart {
  target: string;
  startupWallMsMedian: number;
  inProcessStartupMsMedian: number | null;
  idleRssMiBMedian: number;
}
export interface StaticMetric {
  backend: string;
  loc: { framework: { code: number } };
  dependencies: { direct: unknown[]; installedPackages: number; prodNodeModulesBytes?: number };
}
export interface Summary {
  rows: Row[];
  coldStarts: ColdStart[];
  contracts: { target: string; passed: boolean; pass: number }[];
  equivalence: { target: string; passed: boolean; compared?: number }[];
  staticMetrics?: StaticMetric[];
}

export const BACKENDS = ['node-http', 'bun-serve', 'uwebsockets', 'ultimate-express', 'express', 'fastify', 'hono', 'elysia', 'h3', 'nestjs-express', 'nestjs-fastify', 'nestjs-node'] as const;
export const LABEL: Record<string, string> = {
  'node-http': 'node:http', 'bun-serve': 'Bun.serve', uwebsockets: 'uWebSockets.js', 'ultimate-express': 'ultimate-express',
  express: 'Express', fastify: 'Fastify', hono: 'Hono', elysia: 'Elysia', h3: 'h3',
  'nestjs-express': 'NestJS + Express', 'nestjs-fastify': 'NestJS + Fastify', 'nestjs-node': 'NestJS + NodeAdapter',
};
export const RUNTIMES = ['node24', 'node26', 'bun'] as const;
export const RT: Record<string, string> = { node24: 'Node.js 24', node26: 'Node.js 26', bun: 'Bun' };
export const CLASSES = ['health-closed-c64', 'auth-closed-c64', 'catalog-closed-c64', 'orders-read-closed-c64', 'orders-write-closed-c64'] as const;
export const CLASS_LABEL: Record<string, string> = {
  'health-closed-c64': 'health', 'auth-closed-c64': 'auth (GET /me)', 'catalog-closed-c64': 'catalog', 'orders-read-closed-c64': 'orders read', 'orders-write-closed-c64': 'orders write (POST)',
};

/** Display names of the two studies (falls back to the directory name). */
export function studyLabel(id: string): string {
  if (id.includes('m4max')) return 'Apple M4 Max';
  if (id.includes('amd-ryzen')) return 'AMD Ryzen 7 H 255 (KVM)';
  return id;
}
export function shortStudyLabel(id: string): string {
  if (id.includes('m4max')) return 'M4 Max';
  if (id.includes('amd-ryzen')) return 'Ryzen (KVM)';
  return id;
}

export function readSummary(dir: string): Summary | null {
  const file = join(dir, 'summary.json');
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Summary) : null;
}
export const backendOf = (target: string): string => target.split('@')[0] ?? target;
export const find = (s: Summary | null, key: string, backend: string, runtime: string): Row | undefined =>
  s?.rows.find((row) => row.runKey === key && backendOf(row.target) === backend && row.runtime === runtime);
export const coldStart = (s: Summary | null, backend: string, runtime: string, env = 'docker'): ColdStart | undefined =>
  s?.coldStarts.find((c) => c.target === `${backend}@${runtime}-${env}`);

export function median(xs: number[]): number {
  const s = xs.filter(Number.isFinite).sort((a, b) => a - b);
  if (s.length === 0) return Number.NaN;
  return s.length % 2 === 1 ? (s[(s.length - 1) / 2] as number) : ((s[s.length / 2 - 1] as number) + (s[s.length / 2] as number)) / 2;
}
export function spearman(a: number[], b: number[]): number {
  const rank = (xs: number[]): number[] => {
    const order = xs.map((v, i) => [v, i] as const).sort((x, y) => x[0] - y[0]);
    const r = new Array<number>(xs.length);
    order.forEach(([, i], k) => (r[i] = k + 1));
    return r;
  };
  const ra = rank(a);
  const rb = rank(b);
  const n = a.length;
  return 1 - (6 * ra.reduce((sum, r, i) => sum + (r - (rb[i] as number)) ** 2, 0)) / (n * (n * n - 1));
}

const ok = (x: number | null | undefined): x is number => x !== null && x !== undefined && Number.isFinite(x);
export const f = (x: number | null | undefined, d = 1): string => (ok(x) ? x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—');
export const fi = (x: number | null | undefined): string => (ok(x) ? Math.round(x).toLocaleString('en-US') : '—');
export const ratio = (a: number | undefined, b: number | undefined, d = 2): string => (ok(a) && ok(b) && b > 0 ? `×${f(a / b, d)}` : '—');
export const pct = (a: number | undefined, b: number | undefined): string => {
  if (!ok(a) || !ok(b) || !(b > 0)) return '—';
  return signedPct((a / b - 1) * 100);
};
export const signedPct = (v: number | undefined, d = 0): string => {
  if (!ok(v)) return '—';
  const rounded = Number(v.toFixed(d));
  return rounded === 0 ? `${f(0, d)} %` : `${rounded > 0 ? '+' : '−'}${f(Math.abs(rounded), d)} %`;
};

export function table(md: string[], headers: string[], rows: string[][]): void {
  md.push(`| ${headers.join(' | ')} |`, `|${headers.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.join(' | ')} |`), '');
}

/* ------------------------------------------------------------------ SVG charts */

/*
 * One visual system for every generated chart.
 * - Colours: the data-viz reference palette, checked with its palette validator in both modes — the runtime colours
 *   (blue, orange, aqua) on all pairs because they meet in the scatter plot, the platform colours (violet, red) and
 *   the four line colours on adjacent pairs. Light values are drawn on #ffffff, dark values on #191919.
 * - Each chart is an opaque card whose colours follow prefers-color-scheme, so it reads on GitHub's light and dark
 *   themes and stays readable when the page theme and the system theme disagree.
 * - Ranking charts put the best result at the top. Values are printed beside every bar or in value columns, text never
 *   takes a series colour, and identity never relies on colour alone (legend, row labels, marker shapes).
 */
type Mode = 'light' | 'dark';
const THEME: Record<Mode, { surface: string; border: string; band: string; ink: string; ink2: string; grid: string; axis: string }> = {
  light: { surface: '#ffffff', border: 'rgba(11,11,11,0.14)', band: '#f6f6f6', ink: '#191919', ink2: '#666666', grid: '#e7e7e7', axis: '#c2c2c2' },
  dark: { surface: '#191919', border: 'rgba(255,255,255,0.14)', band: '#202020', ink: '#efefef', ink2: '#9c9c9c', grid: '#303030', axis: '#474747' },
};
/** Series colours by role. The keys become CSS classes: f-<key> (fill) and s-<key> (stroke). */
export const SERIES: Record<string, Record<Mode, string>> = {
  node24: { light: '#257de0', dark: '#338ced' },
  node26: { light: '#f47230', dark: '#e76624' },
  bun: { light: '#00b894', dark: '#00a888' },
  platformA: { light: '#6a4ce2', dark: '#9887ef' },
  platformB: { light: '#ec4647', dark: '#eb6263' },
  line1: { light: '#257de0', dark: '#338ced' },
  line2: { light: '#f47230', dark: '#e76624' },
  line3: { light: '#00b894', dark: '#00a888' },
  line4: { light: '#f2a600', dark: '#d28e05' },
};
export type Shape = 'square' | 'circle' | 'diamond' | 'triangle';
export interface LegendItem { key: string; label: string; shape?: Shape }
export const RUNTIME_LEGEND: LegendItem[] = [{ key: 'node24', label: 'Node.js 24' }, { key: 'node26', label: 'Node.js 26' }, { key: 'bun', label: 'Bun' }];

const WIDTH = 900;
const PAD = 24;
const LIGHT = THEME.light;
const FONT = 'system-ui, -apple-system, Segoe UI, Helvetica, Arial, sans-serif';
const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v: number): string => String(Math.round(v * 10) / 10);
const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const finite = (v: number | undefined): v is number => v !== undefined && Number.isFinite(v);

/** Approximate advance width of a string in the system sans serif; used for layout only. */
export function textWidth(s: string, size: number): number {
  let em = 0;
  for (const ch of s) {
    if (" .,:;'|!ilj()[]·’".includes(ch)) em += 0.3;
    else if ('mwMW@%'.includes(ch)) em += 0.85;
    else if (ch >= 'A' && ch <= 'Z') em += 0.66;
    else if (ch >= '0' && ch <= '9') em += 0.57;
    else em += 0.54;
  }
  return em * size;
}

function wrap(text: string, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line === '' ? word : `${line} ${word}`;
    if (line !== '' && textWidth(next, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line !== '') lines.push(line);
  return lines;
}

interface TextOpts { size?: number; muted?: boolean; anchor?: 'start' | 'middle' | 'end'; weight?: number; num?: boolean }
function text(x: number, y: number, s: string, o: TextOpts = {}): string {
  const cls = `${o.muted === true ? 'ink2' : 'ink'}${o.num === true ? ' num' : ''}`;
  const anchor = o.anchor !== undefined && o.anchor !== 'start' ? ` text-anchor="${o.anchor}"` : '';
  const weight = o.weight !== undefined ? ` font-weight="${o.weight}"` : '';
  return `<text x="${n(x)}" y="${n(y)}" font-size="${o.size ?? 12.5}"${anchor}${weight} class="${cls}" fill="${o.muted === true ? LIGHT.ink2 : LIGHT.ink}">${esc(s)}</text>`;
}
/** A row label: the name in the primary ink, an optional qualifier (runtime, platform) in the secondary ink. */
function rowLabel(x: number, y: number, label: string, detail?: string): string {
  const qualifier = detail !== undefined ? `<tspan class="ink2" fill="${LIGHT.ink2}"> · ${esc(detail)}</tspan>` : '';
  return `<text x="${n(x)}" y="${n(y)}" font-size="12.5" class="ink" fill="${LIGHT.ink}">${esc(label)}${qualifier}</text>`;
}
const fullLabel = (label: string, detail?: string): string => (detail !== undefined ? `${label} · ${detail}` : label);

function style(keys: string[]): string {
  const rules = (m: Mode): string => {
    const t = THEME[m];
    const series = [...new Set(keys)].map((k) => `.f-${k}{fill:${SERIES[k]?.[m] ?? t.ink2}}.s-${k}{stroke:${SERIES[k]?.[m] ?? t.ink2}}`).join('');
    return `.bg{fill:${t.surface};stroke:${t.border}}.band{fill:${t.band}}.ink{fill:${t.ink}}.ink2{fill:${t.ink2}}.grid{stroke:${t.grid}}.axis{stroke:${t.axis}}.ring{stroke:${t.surface}}.conn{stroke:${t.ink2}}${series}`;
  };
  return `<style>.num{font-variant-numeric:tabular-nums}${rules('light')}@media (prefers-color-scheme:dark){${rules('dark')}}</style>`;
}

function marker(shape: Shape, cx: number, cy: number, key: string, r = 5, ring = false, tip?: string): string {
  const attrs = `class="f-${key}${ring ? ' ring' : ''}" fill="${SERIES[key]?.light ?? LIGHT.ink2}"${ring ? ` stroke="${LIGHT.surface}" stroke-width="2"` : ''}`;
  const title = tip !== undefined ? `<title>${esc(tip)}</title>` : '';
  const close = (tag: string): string => (title === '' ? '/>' : `>${title}</${tag}>`);
  if (shape === 'circle') return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" ${attrs}${close('circle')}`;
  if (shape === 'diamond') {
    const d = r * 1.3;
    return `<path d="M${n(cx)},${n(cy - d)}L${n(cx + d)},${n(cy)}L${n(cx)},${n(cy + d)}L${n(cx - d)},${n(cy)}Z" ${attrs}${close('path')}`;
  }
  if (shape === 'triangle') {
    const d = r * 1.3;
    return `<path d="M${n(cx)},${n(cy - d)}L${n(cx + d)},${n(cy + d * 0.75)}L${n(cx - d)},${n(cy + d * 0.75)}Z" ${attrs}${close('path')}`;
  }
  return `<rect x="${n(cx - r)}" y="${n(cy - r)}" width="${2 * r}" height="${2 * r}" rx="2" ${attrs}${close('rect')}`;
}

/** Title, wrapped subtitle and legend; returns the y coordinate where the plot may start. */
function header(title: string, subtitle: string, legend: LegendItem[], lineLegend = false): { parts: string[]; y: number } {
  const parts: string[] = [];
  let y = 34;
  for (const line of wrap(title, 17, WIDTH - 2 * PAD)) {
    parts.push(text(PAD, y, line, { size: 17, weight: 600 }));
    y += 22;
  }
  for (const line of wrap(subtitle, 12.5, WIDTH - 2 * PAD)) {
    parts.push(text(PAD, y, line, { size: 12.5, muted: true }));
    y += 17;
  }
  if (legend.length > 0) {
    y += 8;
    let x = PAD;
    for (const item of legend) {
      if (lineLegend) parts.push(`<line x1="${n(x)}" y1="${n(y - 4)}" x2="${n(x + 22)}" y2="${n(y - 4)}" class="s-${item.key}" stroke="${SERIES[item.key]?.light ?? LIGHT.ink2}" stroke-width="2"/>`);
      parts.push(marker(item.shape ?? 'square', x + (lineLegend ? 11 : 5), y - 4, item.key, lineLegend ? 4 : 5, lineLegend));
      const lx = x + (lineLegend ? 30 : 15);
      parts.push(text(lx, y, item.label));
      x = lx + textWidth(item.label, 12.5) + 22;
    }
    y += 6;
  }
  return { parts, y: y + 20 };
}

function footer(y: number, notes: string[]): { parts: string[]; y: number } {
  const parts: string[] = [];
  for (const note of notes) {
    for (const line of wrap(note, 11, WIDTH - 2 * PAD)) {
      parts.push(text(PAD, y, line, { size: 11, muted: true }));
      y += 15;
    }
  }
  return { parts, y };
}

function frame(height: number, title: string, keys: string[], body: string[]): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${n(height)}" viewBox="0 0 ${WIDTH} ${n(height)}" font-family="${FONT}" role="img" aria-label="${esc(title)}">`,
    `<title>${esc(title)}</title>`,
    style(keys),
    `<rect class="bg" x="0.5" y="0.5" width="${WIDTH - 1}" height="${n(height - 1)}" rx="12" fill="${LIGHT.surface}" stroke="${LIGHT.border}"/>`,
    ...body,
    '</svg>',
  ].join('\n');
}

interface Ticks { lo: number; hi: number; step: number }
function niceTicks(min: number, max: number, count = 5): Ticks {
  const rough = (max - min || Math.abs(max) || 1) / count;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((c) => c >= rough) ?? 10 * mag;
  return { lo: Math.floor(min / step) * step, hi: Math.ceil(max / step) * step, step };
}
function tickValues(t: Ticks): number[] {
  const values: number[] = [];
  for (let i = 0; ; i++) {
    const v = Number((t.lo + i * t.step).toFixed(10));
    if (v > t.hi + t.step / 1e6) break;
    values.push(v);
  }
  return values;
}

/** Tick label formats; `digits` follows the tick step, so every label of an axis has the same precision. */
export type TickFormat = (v: number, digits: number) => string;
export const tickNumber: TickFormat = (v, d) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const tickRatio: TickFormat = (v, d) => `×${tickNumber(v, d)}`;
export const tickPercent: TickFormat = (v, d) => (v === 0 ? '0 %' : `${v > 0 ? '+' : '−'}${tickNumber(Math.abs(v), d)} %`);
const stepDigits = (step: number): number => [0, 1, 2, 3].find((d) => Math.abs(Math.round(step * 10 ** d) - step * 10 ** d) < 1e-6) ?? 4;

/** Axis domain from the data (no empty tail up to the next round tick) and the round ticks that fall inside it. */
function domain(vmin: number, vmax: number, padLo: number, padHi: number): { lo: number; hi: number; ticks: number[]; digits: number } {
  const span = vmax - vmin || Math.abs(vmax) || 1;
  const lo = vmin - span * padLo;
  const hi = vmax + span * padHi;
  for (const count of [5, 8, 12]) {
    const t = niceTicks(vmin, vmax, count);
    const ticks = tickValues(t).filter((v) => v >= lo - span * 1e-9 && v <= hi + span * 1e-9);
    if (ticks.length >= 3 || count === 12) return { lo, hi, ticks, digits: stepDigits(t.step) };
  }
  return { lo, hi, ticks: [], digits: 0 };
}

function xAxis(x: (v: number) => number, ticks: number[], digits: number, top: number, bottom: number, fmt: TickFormat): string[] {
  const parts: string[] = [];
  for (const v of ticks) {
    parts.push(`<line x1="${n(x(v))}" y1="${n(top)}" x2="${n(x(v))}" y2="${n(bottom)}" class="grid" stroke="${LIGHT.grid}"/>`);
    parts.push(text(x(v), bottom + 16, fmt(v, digits), { size: 11, muted: true, anchor: 'middle', num: true }));
  }
  return parts;
}

/** The reference line (baseline of the bars, parity, or a named reference) with an optional label above it. */
function referenceLine(xv: number, top: number, bottom: number, label?: string): string[] {
  const parts = [`<line x1="${n(xv)}" y1="${n(top - 4)}" x2="${n(xv)}" y2="${n(bottom)}" class="axis" stroke="${LIGHT.axis}" stroke-width="1.5"/>`];
  if (label !== undefined) {
    const w = textWidth(label, 11);
    const cx = Math.min(Math.max(xv, PAD + w / 2), WIDTH - PAD - w / 2);
    parts.push(text(cx, top - 10, label, { size: 11, muted: true, anchor: 'middle' }));
  }
  return parts;
}

/** A horizontal bar from the baseline to the value: square at the baseline, 4 px rounded at the data end. */
function barPath(xb: number, xv: number, y: number, h: number): string {
  const w = Math.abs(xv - xb);
  if (w < 0.5) return '';
  const r = Math.min(4, w, h / 2);
  return xv >= xb
    ? `M${n(xb)},${n(y)}H${n(xv - r)}A${r},${r} 0 0 1 ${n(xv)},${n(y + r)}V${n(y + h - r)}A${r},${r} 0 0 1 ${n(xv - r)},${n(y + h)}H${n(xb)}Z`
    : `M${n(xb)},${n(y)}H${n(xv + r)}A${r},${r} 0 0 0 ${n(xv)},${n(y + r)}V${n(y + h - r)}A${r},${r} 0 0 0 ${n(xv + r)},${n(y + h)}H${n(xb)}Z`;
}

export interface RankedItem { label: string; detail?: string; key: string; value: number; suffix?: string }

/**
 * Ranked horizontal bars: one row per item, best result at the top (descending when higher is better, ascending
 * when lower is better), the value printed at the bar end, colour = series key (e.g. the runtime).
 */
export function rankedBars(o: {
  title: string;
  subtitle: string;
  axisLabel: string;
  better: 'higher' | 'lower';
  items: RankedItem[];
  legend: LegendItem[];
  format: (v: number) => string;
  tickFormat?: TickFormat;
  baseline?: number;
  baselineLabel?: string;
  notes?: string[];
}): string {
  const base = o.baseline ?? 0;
  const items = o.items
    .filter((i) => Number.isFinite(i.value))
    .sort((a, b) => (o.better === 'higher' ? b.value - a.value : a.value - b.value) || cmp(fullLabel(a.label, a.detail), fullLabel(b.label, b.detail)));
  const used = new Set(items.map((i) => i.key));
  const head = header(o.title, o.subtitle, o.legend.filter((l) => used.has(l.key)).length > 1 ? o.legend.filter((l) => used.has(l.key)) : []);
  const rowH = 24;
  const barH = 14;
  const rankW = 28;
  const valueText = (i: RankedItem): string => `${o.format(i.value)}${i.suffix ?? ''}`;
  const labelW = Math.max(...items.map((i) => textWidth(fullLabel(i.label, i.detail), 12.5))) + 16;
  const negRoom = Math.max(0, ...items.filter((i) => i.value < base).map((i) => textWidth(valueText(i), 12) + 10));
  const posRoom = Math.max(0, ...items.filter((i) => i.value >= base).map((i) => textWidth(valueText(i), 12) + 10));
  const plotL = PAD + rankW + labelW + negRoom;
  const plotR = WIDTH - PAD - posRoom;
  const vmin = Math.min(base, ...items.map((i) => i.value));
  const vmax = Math.max(base, ...items.map((i) => i.value));
  const dom = domain(vmin, vmax, vmin < base ? 0.02 : 0, vmax > base ? 0.02 : 0);
  const x = (v: number): number => plotL + ((v - dom.lo) / (dom.hi - dom.lo || 1)) * (plotR - plotL);
  const top = head.y + (o.baselineLabel !== undefined ? 14 : 0);
  const bottom = top + items.length * rowH;
  const body = [...head.parts, ...xAxis(x, dom.ticks, dom.digits, top - 4, bottom + 2, o.tickFormat ?? tickNumber), ...referenceLine(x(base), top, bottom + 2, o.baselineLabel)];
  items.forEach((item, idx) => {
    const yc = top + idx * rowH + rowH / 2;
    body.push(text(PAD + rankW - 10, yc + 4, String(idx + 1), { size: 11, muted: true, anchor: 'end', num: true }));
    body.push(rowLabel(PAD + rankW, yc + 4.5, item.label, item.detail));
    const d = barPath(x(base), x(item.value), yc - barH / 2, barH);
    if (d !== '') body.push(`<path d="${d}" class="f-${item.key}" fill="${SERIES[item.key]?.light ?? LIGHT.ink2}"><title>${esc(`${fullLabel(item.label, item.detail)}: ${valueText(item)}`)}</title></path>`);
    const neg = item.value < base;
    body.push(text(neg ? x(item.value) - 6 : x(item.value) + 6, yc + 4, valueText(item), { size: 12, anchor: neg ? 'end' : 'start', num: true }));
  });
  body.push(text((plotL + plotR) / 2, bottom + 38, o.axisLabel, { size: 11.5, muted: true, anchor: 'middle' }));
  const foot = footer(bottom + 62, o.notes ?? []);
  body.push(...foot.parts);
  return frame((o.notes ?? []).length > 0 ? foot.y + 6 : bottom + 54, o.title, [...used], body);
}

export interface PairRow { label: string; detail?: string; a?: number; b?: number }

/**
 * Two-platform comparison as a dot plot: per row a circle (platform A) and a diamond (platform B) joined by a line,
 * plus both values in columns on the right. Rows are sorted best first by the mean of both values, by the mean rank
 * when the absolute scales differ, or by platform B alone (`sortBy: 'b'`); they keep the given order when `better` is 'none'.
 */
export function pairedDots(o: {
  title: string;
  subtitle: string;
  axisLabel: string;
  rows: PairRow[];
  names: { full: [string, string]; short: [string, string] };
  better: 'higher' | 'lower' | 'none';
  sortBy?: 'mean' | 'rank' | 'b';
  format: (v: number) => string;
  tickFormat?: TickFormat;
  baseline?: number;
  baselineLabel?: string;
  includeZero?: boolean;
  notes?: string[];
}): string {
  const rows = o.rows.filter((r) => finite(r.a) || finite(r.b));
  if (o.better !== 'none') {
    const higher = o.better === 'higher';
    let score: (r: PairRow) => number;
    if (o.sortBy === 'rank') {
      const as = rows.map((r) => r.a).filter(finite);
      const bs = rows.map((r) => r.b).filter(finite);
      const rank = (list: number[], v: number | undefined): number | undefined => (finite(v) ? list.filter((w) => (higher ? w > v : w < v)).length + 1 : undefined);
      score = (r) => {
        const ranks = [rank(as, r.a), rank(bs, r.b)].filter(finite);
        return ranks.reduce((s, v) => s + v, 0) / ranks.length;
      };
    } else if (o.sortBy === 'b') {
      score = (r) => (finite(r.b) ? (higher ? -r.b : r.b) : Number.POSITIVE_INFINITY);
    } else {
      score = (r) => {
        const v = [r.a, r.b].filter(finite);
        const mean = v.reduce((s, x) => s + x, 0) / v.length;
        return higher ? -mean : mean;
      };
    }
    rows.sort((p, q) => score(p) - score(q) || cmp(fullLabel(p.label, p.detail), fullLabel(q.label, q.detail)));
  }
  const keys: [string, string] = ['platformA', 'platformB'];
  const shapes: [Shape, Shape] = ['circle', 'diamond'];
  const head = header(o.title, o.subtitle, o.names.full.map((label, i) => ({ key: keys[i] as string, label, shape: shapes[i] })));
  const rowH = 24;
  const values = rows.flatMap((r) => [r.a, r.b]).filter(finite);
  const colW = Math.max(...o.names.short.map((s) => textWidth(s, 11.5) + 16), ...values.map((v) => textWidth(o.format(v), 12))) + 16;
  const labelW = Math.max(...rows.map((r) => textWidth(fullLabel(r.label, r.detail), 12.5))) + 18;
  const plotL = PAD + labelW;
  const colBRight = WIDTH - PAD - 4;
  const colARight = colBRight - colW;
  const plotR = colARight - colW - 18;
  const base = o.baseline;
  const extent = [...values, ...(base !== undefined ? [base] : []), ...(o.includeZero === true ? [0] : [])];
  const dom = domain(Math.min(...extent), Math.max(...extent), 0.05, 0.05);
  const x = (v: number): number => plotL + ((v - dom.lo) / (dom.hi - dom.lo || 1)) * (plotR - plotL);
  const top = head.y + 14;
  const bottom = top + rows.length * rowH;
  const body = [...head.parts];
  rows.forEach((_, idx) => {
    if (idx % 2 === 1) body.push(`<rect x="${PAD - 8}" y="${n(top + idx * rowH)}" width="${WIDTH - 2 * PAD + 16}" height="${rowH}" class="band" fill="${LIGHT.band}"/>`);
  });
  body.push(...xAxis(x, dom.ticks, dom.digits, top - 4, bottom + 2, o.tickFormat ?? tickNumber));
  if (base !== undefined) body.push(...referenceLine(x(base), top, bottom + 2, o.baselineLabel));
  o.names.short.forEach((name, i) => {
    const right = i === 0 ? colARight : colBRight;
    body.push(marker(shapes[i] as Shape, right - textWidth(name, 11.5) - 10, top - 13, keys[i] as string, 4));
    body.push(text(right, top - 9, name, { size: 11.5, muted: true, anchor: 'end' }));
  });
  rows.forEach((row, idx) => {
    const yc = top + idx * rowH + rowH / 2;
    body.push(rowLabel(PAD, yc + 4.5, row.label, row.detail));
    if (finite(row.a) && finite(row.b)) body.push(`<line x1="${n(x(row.a))}" y1="${n(yc)}" x2="${n(x(row.b))}" y2="${n(yc)}" class="conn" stroke="${LIGHT.ink2}" stroke-width="2" stroke-opacity="0.45"/>`);
    const name = fullLabel(row.label, row.detail);
    if (finite(row.a)) body.push(marker('circle', x(row.a), yc, 'platformA', 5, true, `${name} — ${o.names.full[0]}: ${o.format(row.a)}`));
    if (finite(row.b)) body.push(marker('diamond', x(row.b), yc, 'platformB', 5, true, `${name} — ${o.names.full[1]}: ${o.format(row.b)}`));
    body.push(text(colARight, yc + 4, finite(row.a) ? o.format(row.a) : '—', { size: 12, anchor: 'end', num: true, muted: !finite(row.a) }));
    body.push(text(colBRight, yc + 4, finite(row.b) ? o.format(row.b) : '—', { size: 12, anchor: 'end', num: true, muted: !finite(row.b) }));
  });
  body.push(text((plotL + plotR) / 2, bottom + 38, o.axisLabel, { size: 11.5, muted: true, anchor: 'middle' }));
  const foot = footer(bottom + 62, o.notes ?? []);
  body.push(...foot.parts);
  return frame((o.notes ?? []).length > 0 ? foot.y + 6 : bottom + 54, o.title, keys, body);
}

/** Scatter plot with an optional y = x diagonal; points coloured by series key, selected points labelled. */
export function scatter(o: {
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  diagonalLabel?: string;
  legend: LegendItem[];
  points: { x: number; y: number; key: string; label: string; show?: boolean; labelPos?: 'left' | 'right' | 'below' | 'above' }[];
  notes?: string[];
}): string {
  const head = header(o.title, o.subtitle, o.legend.map((l) => ({ ...l, shape: 'circle' as Shape })));
  const left = 86;
  const right = WIDTH - 36;
  const top = head.y + 4;
  const bottom = top + 470;
  const xs = o.points.map((p) => p.x);
  const ys = o.points.map((p) => p.y);
  const diagonal = o.diagonalLabel !== undefined;
  const tx = diagonal ? niceTicks(Math.min(...xs, ...ys), Math.max(...xs, ...ys)) : niceTicks(Math.min(...xs), Math.max(...xs));
  const ty = diagonal ? tx : niceTicks(Math.min(...ys), Math.max(...ys));
  const x = (v: number): number => left + ((v - tx.lo) / (tx.hi - tx.lo || 1)) * (right - left);
  const y = (v: number): number => bottom - ((v - ty.lo) / (ty.hi - ty.lo || 1)) * (bottom - top);
  const body = [...head.parts];
  for (const v of tickValues(tx)) body.push(`<line x1="${n(x(v))}" y1="${n(top)}" x2="${n(x(v))}" y2="${n(bottom)}" class="grid" stroke="${LIGHT.grid}"/>`, text(x(v), bottom + 18, f(v, 2), { size: 11, muted: true, anchor: 'middle', num: true }));
  for (const v of tickValues(ty)) body.push(`<line x1="${left}" y1="${n(y(v))}" x2="${right}" y2="${n(y(v))}" class="grid" stroke="${LIGHT.grid}"/>`, text(left - 8, y(v) + 4, f(v, 2), { size: 11, muted: true, anchor: 'end', num: true }));
  if (diagonal) {
    body.push(`<line x1="${n(x(tx.lo))}" y1="${n(y(tx.lo))}" x2="${n(x(tx.hi))}" y2="${n(y(tx.hi))}" class="axis" stroke="${LIGHT.axis}" stroke-width="1.5"/>`);
    body.push(text(x(tx.hi) - 8, y(tx.hi) + 18, o.diagonalLabel ?? '', { size: 11, muted: true, anchor: 'end' }));
  }
  for (const p of o.points) body.push(marker('circle', x(p.x), y(p.y), p.key, 5.5, true, `${p.label}: ${f(p.x, 2)} / ${f(p.y, 2)}`));
  for (const p of o.points.filter((q) => q.show === true)) {
    const pos = p.labelPos ?? (x(p.x) > right - 190 ? 'left' : 'right');
    const dx = pos === 'left' ? -11 : pos === 'right' ? 11 : 0;
    const dy = pos === 'below' ? 21 : pos === 'above' ? -12 : 4;
    body.push(text(x(p.x) + dx, y(p.y) + dy, p.label, { size: 11.5, anchor: pos === 'left' ? 'end' : pos === 'right' ? 'start' : 'middle' }));
  }
  body.push(text((left + right) / 2, bottom + 42, o.xLabel, { size: 12, muted: true, anchor: 'middle' }));
  const yMid = (top + bottom) / 2;
  body.push(`<text x="24" y="${n(yMid)}" font-size="12" text-anchor="middle" transform="rotate(-90 24 ${n(yMid)})" class="ink2" fill="${LIGHT.ink2}">${esc(o.yLabel)}</text>`);
  const foot = footer(bottom + 66, o.notes ?? []);
  body.push(...foot.parts);
  return frame((o.notes ?? []).length > 0 ? foot.y + 6 : bottom + 58, o.title, o.points.map((p) => p.key), body);
}

/** Line chart with a logarithmic y axis (latency vs. load); each line has its own colour and marker shape. */
export function logLines(o: {
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  lines: { name: string; key: string; shape: Shape; points: { x: number; y: number }[] }[];
  notes?: string[];
}): string {
  const head = header(o.title, o.subtitle, o.lines.map((l) => ({ key: l.key, label: l.name, shape: l.shape })), true);
  const left = 86;
  const right = WIDTH - 36;
  const top = head.y + 4;
  const bottom = top + 390;
  const xs = o.lines.flatMap((l) => l.points.map((p) => p.x));
  const ys = o.lines.flatMap((l) => l.points.map((p) => p.y)).filter((v) => v > 0);
  const tx = niceTicks(0, Math.max(...xs));
  const yLo = 10 ** Math.floor(Math.log10(Math.min(...ys)));
  const yHi = 10 ** Math.ceil(Math.log10(Math.max(...ys)));
  const x = (v: number): number => left + ((v - tx.lo) / (tx.hi - tx.lo || 1)) * (right - left);
  const y = (v: number): number => bottom - ((Math.log10(v) - Math.log10(yLo)) / (Math.log10(yHi) - Math.log10(yLo) || 1)) * (bottom - top);
  const body = [...head.parts];
  for (const v of tickValues(tx)) body.push(`<line x1="${n(x(v))}" y1="${n(top)}" x2="${n(x(v))}" y2="${n(bottom)}" class="grid" stroke="${LIGHT.grid}"/>`, text(x(v), bottom + 18, `${f(v, 0)} %`, { size: 11, muted: true, anchor: 'middle', num: true }));
  for (let e = Math.round(Math.log10(yLo)); e <= Math.round(Math.log10(yHi)); e++) {
    const v = 10 ** e;
    body.push(`<line x1="${left}" y1="${n(y(v))}" x2="${right}" y2="${n(y(v))}" class="grid" stroke="${LIGHT.grid}"/>`, text(left - 8, y(v) + 4, v >= 1 ? fi(v) : f(v, -e), { size: 11, muted: true, anchor: 'end', num: true }));
  }
  for (const l of o.lines) {
    const pts = [...l.points].filter((p) => p.y > 0).sort((a, b) => a.x - b.x);
    body.push(`<polyline fill="none" class="s-${l.key}" stroke="${SERIES[l.key]?.light ?? LIGHT.ink2}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.map((p) => `${n(x(p.x))},${n(y(p.y))}`).join(' ')}"/>`);
  }
  for (const l of o.lines) for (const p of l.points.filter((q) => q.y > 0)) body.push(marker(l.shape, x(p.x), y(p.y), l.key, 4.5, true, `${l.name}: ${f(p.x, 0)} % of the maximum → p99 ${f(p.y, 2)} ms`));
  body.push(text((left + right) / 2, bottom + 42, o.xLabel, { size: 12, muted: true, anchor: 'middle' }));
  const yMid = (top + bottom) / 2;
  body.push(`<text x="24" y="${n(yMid)}" font-size="12" text-anchor="middle" transform="rotate(-90 24 ${n(yMid)})" class="ink2" fill="${LIGHT.ink2}">${esc(o.yLabel)}</text>`);
  const foot = footer(bottom + 66, o.notes ?? []);
  body.push(...foot.parts);
  return frame((o.notes ?? []).length > 0 ? foot.y + 6 : bottom + 58, o.title, o.lines.map((l) => l.key), body);
}
