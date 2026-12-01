import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { api, expectJson, expectProblem } from './client.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('health & cross-cutting HTTP behaviour', () => {
  test('GET /health returns {status:"ok"}', async () => {
    const response = await api('GET', '/health');
    expectJson(response, 200);
    assert.deepEqual(response.json, { status: 'ok' });
  });

  test('every response carries a generated UUID request id', async () => {
    const response = await api('GET', '/health');
    assert.match(response.headers.get('x-request-id') ?? '', UUID);
  });

  test('a well-formed client request id is echoed', async () => {
    const response = await api('GET', '/health', { headers: { 'x-request-id': 'trace-abc_123.4' } });
    assert.equal(response.headers.get('x-request-id'), 'trace-abc_123.4');
  });

  test('a malformed client request id is replaced', async () => {
    const response = await api('GET', '/health', { headers: { 'x-request-id': 'bad id with spaces' } });
    assert.match(response.headers.get('x-request-id') ?? '', UUID);
  });

  test('no framework fingerprint and no ETag', async () => {
    const response = await api('GET', '/products/1');
    assert.equal(response.headers.get('x-powered-by'), null);
    assert.equal(response.headers.get('etag'), null);
  });

  test('unknown route → 404 problem with request id', async () => {
    const response = await api('GET', '/does-not-exist');
    expectProblem(response, 404, 'not-found');
    assert.match(response.headers.get('x-request-id') ?? '', UUID);
  });

  test('unsupported method on a known path → 404 problem', async () => {
    expectProblem(await api('DELETE', '/products/1'), 404, 'not-found');
  });

  // Rejections by the framework's router: the exact problem type is framework-specific (404 "no such resource"
  // or 400 path validation), but it must be a contract problem with a request id — never a 500 or a raw framework body.
  for (const [label, path] of [
    ['malformed percent-encoding in a path parameter', '/products/%ZZ'],
    ['over-long path parameter', `/products/${'1'.repeat(150)}`],
  ] as const) {
    test(`${label} → 400 or 404 problem`, async () => {
      const response = await api('GET', path);
      assert.ok(response.status === 400 || response.status === 404, `expected 400/404, got ${response.status}: ${response.text}`);
      expectProblem(response, response.status, response.status === 404 ? 'not-found' : 'validation-error');
      assert.match(response.headers.get('x-request-id') ?? '', UUID);
    });
  }

  test('error responses carry the request id too', async () => {
    const response = await api('GET', '/products/999999', { headers: { 'x-request-id': 'req-42' } });
    expectProblem(response, 404, 'not-found');
    assert.equal(response.headers.get('x-request-id'), 'req-42');
  });
});
