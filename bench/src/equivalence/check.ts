/**
 * Response-equivalence check (differential testing against a golden transcript).
 *
 *   node bench/src/equivalence/check.ts --target http://127.0.0.1:3000            # compare with the golden file
 *   node bench/src/equivalence/check.ts --target http://127.0.0.1:3000 --record   # (re)create the golden file
 *
 * Replays a deterministic sequence of ~4 000 requests against a FRESHLY started server: hand-written edge
 * cases (every error path of the contract) followed by the `mixed` and `catalog` load-generator pools.
 * Every response is reduced to status, media type, the contract headers and a SHA-256 of its canonical
 * JSON body (keys sorted; login tokens and timestamps of newly created orders normalised). Any difference
 * from the golden transcript (recorded from the reference implementation) is a functional mismatch.
 * Byte-length differences of semantically equal bodies are reported separately (key order, whitespace).
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createDataset, customerEmail, DATASET, FIRST_CUSTOMER_ID, SEED_PASSWORDS } from '@nbb/shared';
import { buildScenario, type ScenarioContext } from '../loadgen/scenarios.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const DEFAULT_GOLDEN = join(ROOT, 'bench/fixtures/equivalence-golden.ndjson');

interface Step {
  label: string;
  method: string;
  path: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface Observation {
  label: string;
  status: number;
  mediaType: string;
  location: string | null;
  wwwAuthenticate: string | null;
  hasRequestId: boolean;
  fingerprintHeaders: string[];
  bytes: number;
  hash: string;
}

const json = (value: unknown): string => JSON.stringify(value);
const JSON_HEADERS = { 'content-type': 'application/json' };
const ADDRESS = { fullName: 'Equivalence Check', line1: '1 Contract Street', city: 'Berlin', postalCode: '10115', country: 'DE' };

/** Every contract error path and a few success edge cases, with exact bodies compared. */
function edgeCases(customer: string, admin: string): Step[] {
  const auth = (token: string) => ({ authorization: `Bearer ${token}` });
  const order = (extra: Record<string, unknown> = {}) =>
    json({ items: [{ productId: 7, quantity: 1 }], shippingMethod: 'standard', shippingAddress: ADDRESS, ...extra });
  return [
    { label: 'health', method: 'GET', path: '/health' },
    { label: 'unknown route', method: 'GET', path: '/nope' },
    { label: 'unsupported method', method: 'DELETE', path: '/products/1' },
    { label: 'product bad id', method: 'GET', path: '/products/abc' },
    { label: 'product zero id', method: 'GET', path: '/products/0' },
    { label: 'product missing', method: 'GET', path: '/products/999999' },
    { label: 'products bad limit', method: 'GET', path: '/products?limit=0' },
    { label: 'products many issues', method: 'GET', path: '/products?limit=101&page=x&sort=bad&category=none' },
    { label: 'products price order', method: 'GET', path: '/products?minPrice=500&maxPrice=100' },
    { label: 'products empty q', method: 'GET', path: '/products?q=' },
    { label: 'products unknown param', method: 'GET', path: '/products?utm=1&limit=2' },
    { label: 'login ok', method: 'POST', path: '/auth/login', headers: JSON_HEADERS, body: json({ email: customerEmail(1), password: SEED_PASSWORDS.customer }) },
    { label: 'login wrong password', method: 'POST', path: '/auth/login', headers: JSON_HEADERS, body: json({ email: customerEmail(1), password: 'wrong-pass' }) },
    { label: 'login invalid body', method: 'POST', path: '/auth/login', headers: JSON_HEADERS, body: json({ email: 'x', password: 'y', extra: 1 }) },
    { label: 'login primitive', method: 'POST', path: '/auth/login', headers: JSON_HEADERS, body: '42' },
    { label: 'login malformed', method: 'POST', path: '/auth/login', headers: JSON_HEADERS, body: '{"email":' },
    { label: 'login empty body', method: 'POST', path: '/auth/login', headers: JSON_HEADERS, body: '' },
    { label: 'login text/plain', method: 'POST', path: '/auth/login', headers: { 'content-type': 'text/plain' }, body: 'x' },
    { label: 'login too large', method: 'POST', path: '/auth/login', headers: JSON_HEADERS, body: json({ email: 'a@b.cd', password: 'p'.repeat(70_000) }) },
    { label: 'me anonymous', method: 'GET', path: '/me' },
    { label: 'me basic', method: 'GET', path: '/me', headers: { authorization: 'Basic abc' } },
    { label: 'me garbage token', method: 'GET', path: '/me', headers: auth('a.b.c') },
    { label: 'me ok', method: 'GET', path: '/me', headers: auth(customer) },
    { label: 'orders bad query', method: 'GET', path: '/orders?limit=51&status=lost', headers: auth(customer) },
    { label: 'order foreign', method: 'GET', path: '/orders/3', headers: auth(customer) },
    { label: 'order anonymous bad id', method: 'GET', path: '/orders/x1' },
    { label: 'order bad id', method: 'GET', path: '/orders/x1', headers: auth(customer) },
    { label: 'create anonymous', method: 'POST', path: '/orders', headers: { 'content-type': 'text/plain' }, body: '{' },
    { label: 'create admin', method: 'POST', path: '/orders', headers: { ...JSON_HEADERS, ...auth(admin) }, body: order() },
    { label: 'create text/plain', method: 'POST', path: '/orders', headers: { 'content-type': 'text/plain', ...auth(customer) }, body: '{' },
    { label: 'create malformed', method: 'POST', path: '/orders', headers: { ...JSON_HEADERS, ...auth(customer) }, body: '{' },
    { label: 'create many issues', method: 'POST', path: '/orders', headers: { ...JSON_HEADERS, ...auth(customer) },
      body: json({ items: [{ productId: 1, quantity: 0 }, { productId: 1, quantity: 1.5 }], shippingMethod: 'air', shippingAddress: { ...ADDRESS, country: 'XX', postalCode: '!' }, couponCode: 'bad', gift: true }) },
    { label: 'create unknown product', method: 'POST', path: '/orders', headers: { ...JSON_HEADERS, ...auth(customer) }, body: json({ items: [{ productId: 999999, quantity: 1 }], shippingMethod: 'standard', shippingAddress: ADDRESS }) },
    { label: 'create unknown coupon', method: 'POST', path: '/orders', headers: { ...JSON_HEADERS, ...auth(customer) }, body: order({ couponCode: 'NOSUCHCODE' }) },
    { label: 'create expired coupon', method: 'POST', path: '/orders', headers: { ...JSON_HEADERS, ...auth(customer) }, body: order({ couponCode: 'SPRING2024' }) },
    { label: 'create ok', method: 'POST', path: '/orders', headers: { ...JSON_HEADERS, ...auth(customer) }, body: order({ couponCode: 'FREESHIP', shippingAddress: { ...ADDRESS, line2: 'Floor 2' } }) },
    { label: 'stats customer', method: 'GET', path: '/admin/stats', headers: auth(customer) },
    { label: 'stats admin', method: 'GET', path: '/admin/stats', headers: auth(admin) },
  ];
}

/** Recursively sorts object keys so that key order does not affect the hash. */
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value as object).sort().map((key) => [key, canonical((value as Record<string, unknown>)[key])]));
  }
  return value;
}

/** Normalises values that legitimately differ between runs: issued tokens and creation timestamps of new orders. */
function normalise(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalise);
  if (value === null || typeof value !== 'object') return value;
  const record = { ...(value as Record<string, unknown>) };
  if (typeof record['accessToken'] === 'string') record['accessToken'] = '<token>';
  if (typeof record['id'] === 'number' && record['id'] > DATASET.seededOrders && 'createdAt' in record && 'status' in record) {
    record['createdAt'] = '<created-at>';
  }
  for (const key of Object.keys(record)) record[key] = normalise(record[key]);
  return record;
}

async function observe(base: string, step: Step): Promise<Observation> {
  const response = await fetch(base + step.path, { method: step.method, headers: step.headers, body: step.body });
  const text = await response.text();
  let bodyKey: string;
  try {
    bodyKey = JSON.stringify(canonical(normalise(JSON.parse(text))));
  } catch {
    bodyKey = `non-json:${text}`;
  }
  const header = (name: string) => response.headers.get(name);
  return {
    label: step.label,
    status: response.status,
    mediaType: (header('content-type') ?? '').split(';')[0]?.trim().toLowerCase() ?? '',
    location: header('location'),
    wwwAuthenticate: header('www-authenticate'),
    hasRequestId: header('x-request-id') !== null,
    fingerprintHeaders: ['x-powered-by', 'etag'].filter((name) => header(name) !== null),
    bytes: Buffer.byteLength(text),
    hash: createHash('sha256').update(bodyKey).digest('hex').slice(0, 24),
  };
}

async function login(base: string, email: string, password: string): Promise<string> {
  const response = await fetch(`${base}/auth/login`, { method: 'POST', headers: JSON_HEADERS, body: json({ email, password }) });
  if (response.status !== 200) throw new Error(`login failed (${response.status})`);
  return ((await response.json()) as { accessToken: string }).accessToken;
}

export async function transcript(base: string): Promise<Observation[]> {
  const customers = await Promise.all(
    Array.from({ length: 20 }, async (_, index) => ({
      id: FIRST_CUSTOMER_ID + index,
      token: await login(base, customerEmail(index + 1), SEED_PASSWORDS.customer),
    })),
  );
  const admin = await login(base, 'admin@example.com', SEED_PASSWORDS.admin);
  const context: ScenarioContext = { dataset: createDataset(), customers, adminToken: admin };
  const steps: Step[] = [...edgeCases(customers[0]?.token ?? '', admin)];
  for (const scenario of ['mixed', 'catalog']) {
    const built = buildScenario(scenario, context, 1);
    for (const request of built.requests) {
      steps.push({ label: `${scenario}: ${built.endpoints[request.endpoint]}`, method: request.method, path: request.path, headers: request.headers, body: request.body });
    }
  }
  const observations: Observation[] = [];
  for (const step of steps) observations.push(await observe(base, step));
  return observations;
}

type GoldenRow = [status: number, mediaType: string, location: string | null, wwwAuthenticate: string | null, hasRequestId: 0 | 1, fingerprints: string, bytes: number, hash: string];

/** Compact golden format: one tuple per response; labels are re-derived from the (deterministic) step list. */
export function encodeGolden(observations: Observation[], recordedFrom: string): string {
  const rows: GoldenRow[] = observations.map((o) => [o.status, o.mediaType, o.location, o.wwwAuthenticate, o.hasRequestId ? 1 : 0, o.fingerprintHeaders.join(','), o.bytes, o.hash]);
  return `${JSON.stringify({ format: 'nbb.equivalence.v1', recordedAt: new Date().toISOString(), recordedFrom, count: rows.length })}\n${rows.map((row) => JSON.stringify(row)).join('\n')}\n`;
}

export function decodeGolden(text: string, labelsFrom: readonly Observation[]): Observation[] {
  const [, ...lines] = text.trimEnd().split('\n');
  return lines.map((line, index) => {
    const [status, mediaType, location, wwwAuthenticate, hasRequestId, fingerprints, bytes, hash] = JSON.parse(line) as GoldenRow;
    return {
      label: labelsFrom[index]?.label ?? `#${index}`, status, mediaType, location, wwwAuthenticate, hasRequestId: hasRequestId === 1,
      fingerprintHeaders: fingerprints === '' ? [] : fingerprints.split(','), bytes, hash,
    };
  });
}

export interface EquivalenceResult {
  compared: number;
  mismatches: { index: number; label: string; fields: string[]; expected: Partial<Observation>; actual: Partial<Observation> }[];
  byteDifferences: number;
  passed: boolean;
}

export function compare(golden: Observation[], actual: Observation[]): EquivalenceResult {
  const mismatches: EquivalenceResult['mismatches'] = [];
  let byteDifferences = 0;
  const fields = ['status', 'mediaType', 'location', 'wwwAuthenticate', 'hasRequestId', 'fingerprintHeaders', 'hash'] as const;
  for (let index = 0; index < Math.max(golden.length, actual.length); index++) {
    const expected = golden[index];
    const got = actual[index];
    if (expected === undefined || got === undefined) {
      mismatches.push({ index, label: expected?.label ?? got?.label ?? '?', fields: ['missing'], expected: expected ?? {}, actual: got ?? {} });
      continue;
    }
    const differing = fields.filter((field) => JSON.stringify(expected[field]) !== JSON.stringify(got[field]));
    if (differing.length > 0) mismatches.push({ index, label: expected.label, fields: differing, expected, actual: got });
    else if (expected.bytes !== got.bytes) byteDifferences++;
  }
  return { compared: actual.length, mismatches, byteDifferences, passed: mismatches.length === 0 };
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: { target: { type: 'string' }, golden: { type: 'string', default: DEFAULT_GOLDEN }, record: { type: 'boolean', default: false } },
  });
  const base = (values.target ?? '').replace(/\/$/, '');
  if (!/^https?:\/\//.test(base)) throw new Error('--target http(s)://host:port is required');
  const observations = await transcript(base);
  if (values.record) {
    mkdirSync(dirname(values.golden), { recursive: true });
    writeFileSync(values.golden, encodeGolden(observations, base));
    process.stdout.write(`${JSON.stringify({ recorded: observations.length, golden: values.golden })}\n`);
  } else {
    const golden = decodeGolden(readFileSync(values.golden, 'utf8'), observations);
    const result = compare(golden, observations);
    process.stdout.write(`${JSON.stringify({ ...result, mismatches: result.mismatches.slice(0, 20), mismatchCount: result.mismatches.length })}\n`);
    process.exitCode = result.passed ? 0 : 1;
  }
}
