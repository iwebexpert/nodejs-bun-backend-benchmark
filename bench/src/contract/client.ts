import assert from 'node:assert/strict';
import { customerEmail, DATASET, SEED_PASSWORDS } from '@nbb/shared';

/** Black-box HTTP client for contract tests. Target: TARGET_URL (default http://127.0.0.1:3000). */
export const BASE_URL = (process.env['TARGET_URL'] ?? 'http://127.0.0.1:3000').replace(/\/$/, '');

export interface ApiResponse {
  status: number;
  headers: Headers;
  text: string;
  /** Parsed JSON body (contract tests inspect arbitrary shapes). */
  json: any;
}

export interface RequestOptions {
  token?: string;
  body?: unknown;
  rawBody?: string;
  headers?: Record<string, string>;
}

export async function api(method: string, path: string, options: RequestOptions = {}): Promise<ApiResponse> {
  const headers: Record<string, string> = { ...options.headers };
  if (options.token !== undefined) headers['authorization'] = `Bearer ${options.token}`;
  let body: string | undefined;
  if (options.rawBody !== undefined) body = options.rawBody;
  else if (options.body !== undefined) {
    body = JSON.stringify(options.body);
    headers['content-type'] ??= 'application/json';
  }
  const response = await fetch(BASE_URL + path, { method, headers, body });
  const text = await response.text();
  let json: unknown;
  try {
    json = text === '' ? undefined : JSON.parse(text);
  } catch {
    json = undefined;
  }
  return { status: response.status, headers: response.headers, text, json };
}

/** Read-only fixture customer; outside the load generator's default customers (1–20). */
export const CUSTOMER_1 = { id: 92, email: customerEmail(91), password: SEED_PASSWORDS.customer };
/** Customer used by order-creating tests, so read-only assertions on CUSTOMER_1 stay stable across reruns. */
export const CUSTOMER_WRITER = { id: 52, email: customerEmail(51), password: SEED_PASSWORDS.customer };
export const GOLD_CUSTOMER = { id: 6, email: customerEmail(5), password: SEED_PASSWORDS.customer };
export const ADMIN = { id: 1, email: 'admin@example.com', password: SEED_PASSWORDS.admin };
export const PRODUCT_COUNT = DATASET.products;

const tokenCache = new Map<string, string>();
export async function tokenFor(user: { email: string; password: string }): Promise<string> {
  const cached = tokenCache.get(user.email);
  if (cached !== undefined) return cached;
  const response = await api('POST', '/auth/login', { body: { email: user.email, password: user.password } });
  assert.equal(response.status, 200, `login failed for ${user.email}: ${response.text}`);
  tokenCache.set(user.email, response.json.accessToken);
  return response.json.accessToken;
}

const PROBLEM_KEYS = ['detail', 'status', 'title', 'type'];

/** Asserts an RFC 9457 problem response with the contract's problem type. */
export function expectProblem(response: ApiResponse, status: number, code: string): void {
  assert.equal(response.status, status, `expected ${status} ${code}, got ${response.status}: ${response.text}`);
  assert.match(response.headers.get('content-type') ?? '', /^application\/problem\+json\b/);
  assert.equal(response.json?.type, `https://order-lab.example/problems/${code}`);
  assert.equal(response.json?.status, status);
  assert.equal(typeof response.json?.title, 'string');
  assert.equal(typeof response.json?.detail, 'string');
  const keys = Object.keys(response.json).filter((key) => key !== 'errors').sort();
  assert.deepEqual(keys, PROBLEM_KEYS);
  if (status === 401) assert.equal(response.headers.get('www-authenticate'), 'Bearer realm="order-lab"');
}

/** Asserts a 400 validation-error that contains a specific field error. */
export function expectFieldError(response: ApiResponse, location: string, path: string, code?: string): void {
  expectProblem(response, 400, 'validation-error');
  const errors: { location: string; path: string; code: string; message: string }[] = response.json.errors;
  assert.ok(Array.isArray(errors) && errors.length > 0, 'errors[] must be a non-empty array');
  for (const error of errors) assert.deepEqual(Object.keys(error).sort(), ['code', 'location', 'message', 'path']);
  const match = errors.find((error) => error.location === location && error.path === path);
  assert.ok(match, `no ${location}:${path} error in ${JSON.stringify(errors)}`);
  if (code !== undefined) assert.equal(match.code, code);
}

export function expectJson(response: ApiResponse, status: number): void {
  assert.equal(response.status, status, `expected ${status}, got ${response.status}: ${response.text}`);
  assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/);
}

export function keysOf(value: object): string[] {
  return Object.keys(value).sort();
}
