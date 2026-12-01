import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { API, DEFAULT_JWT_SECRET, TokenService } from '@nbb/shared';
import { ADMIN, CUSTOMER_1, GOLD_CUSTOMER, api, expectFieldError, expectJson, expectProblem, keysOf, tokenFor } from './client.ts';

const PROFILE_KEYS = ['createdAt', 'email', 'id', 'name', 'role', 'tier'];

/** Tokens minted with the contract's default secret (servers under test must run without JWT_SECRET). */
const tokens = new TokenService({
  secret: DEFAULT_JWT_SECRET,
  ttlSeconds: API.tokenTtlSeconds,
  issuer: API.jwtIssuer,
  audience: API.jwtAudience,
});

describe('POST /auth/login', () => {
  test('valid customer credentials → bearer token and profile', async () => {
    const response = await api('POST', '/auth/login', { body: { email: CUSTOMER_1.email, password: CUSTOMER_1.password } });
    expectJson(response, 200);
    assert.deepEqual(keysOf(response.json), ['accessToken', 'expiresIn', 'tokenType', 'user']);
    assert.equal(response.json.tokenType, 'Bearer');
    assert.equal(response.json.expiresIn, 3600);
    assert.match(response.json.accessToken, /^[\w-]+\.[\w-]+\.[\w-]+$/);
    assert.deepEqual(keysOf(response.json.user), PROFILE_KEYS);
    assert.deepEqual(
      { id: response.json.user.id, email: response.json.user.email, role: response.json.user.role, tier: response.json.user.tier },
      { id: CUSTOMER_1.id, email: CUSTOMER_1.email, role: 'customer', tier: 'standard' },
    );
  });

  test('email is case-insensitive', async () => {
    const response = await api('POST', '/auth/login', { body: { email: ADMIN.email.toUpperCase(), password: ADMIN.password } });
    expectJson(response, 200);
    assert.equal(response.json.user.role, 'admin');
  });

  test('wrong password → 401 invalid-credentials', async () => {
    const response = await api('POST', '/auth/login', { body: { email: CUSTOMER_1.email, password: 'wrong-password' } });
    expectProblem(response, 401, 'invalid-credentials');
  });

  test('unknown email → 401 invalid-credentials', async () => {
    const response = await api('POST', '/auth/login', { body: { email: 'nobody@example.com', password: 'whatever-123' } });
    expectProblem(response, 401, 'invalid-credentials');
  });

  test('invalid email → 400 body:email', async () => {
    const response = await api('POST', '/auth/login', { body: { email: 'not-an-email', password: 'long-enough' } });
    expectFieldError(response, 'body', 'email', 'invalid_format');
  });

  test('short password → 400 body:password too_small', async () => {
    const response = await api('POST', '/auth/login', { body: { email: CUSTOMER_1.email, password: 'short' } });
    expectFieldError(response, 'body', 'password', 'too_small');
  });

  test('unknown property → 400 unrecognized_keys', async () => {
    const response = await api('POST', '/auth/login', {
      body: { email: CUSTOMER_1.email, password: CUSTOMER_1.password, remember: true },
    });
    expectFieldError(response, 'body', '', 'unrecognized_keys');
  });

  test('JSON primitive body → 400 validation-error at root', async () => {
    const response = await api('POST', '/auth/login', { rawBody: '"just a string"', headers: { 'content-type': 'application/json' } });
    expectFieldError(response, 'body', '', 'invalid_type');
  });

  test('malformed JSON → 400 malformed-json', async () => {
    const response = await api('POST', '/auth/login', { rawBody: '{"email": ', headers: { 'content-type': 'application/json' } });
    expectProblem(response, 400, 'malformed-json');
  });

  test('empty JSON body → 400 malformed-json (an empty string is not JSON)', async () => {
    const response = await api('POST', '/auth/login', { rawBody: '', headers: { 'content-type': 'application/json' } });
    expectProblem(response, 400, 'malformed-json');
  });

  test('non-JSON content type → 415', async () => {
    const response = await api('POST', '/auth/login', { rawBody: 'email=a', headers: { 'content-type': 'text/plain' } });
    expectProblem(response, 415, 'unsupported-media-type');
  });

  test('content type with charset parameter is accepted', async () => {
    const response = await api('POST', '/auth/login', {
      rawBody: JSON.stringify({ email: CUSTOMER_1.email, password: CUSTOMER_1.password }),
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
    expectJson(response, 200);
  });

  test('body larger than 64 KiB → 413', async () => {
    const response = await api('POST', '/auth/login', {
      rawBody: JSON.stringify({ email: CUSTOMER_1.email, password: 'x'.repeat(70_000) }),
      headers: { 'content-type': 'application/json' },
    });
    expectProblem(response, 413, 'payload-too-large');
  });
});

describe('GET /me', () => {
  test('returns the authenticated profile', async () => {
    const response = await api('GET', '/me', { token: await tokenFor(GOLD_CUSTOMER) });
    expectJson(response, 200);
    assert.deepEqual(keysOf(response.json), PROFILE_KEYS);
    assert.equal(response.json.id, GOLD_CUSTOMER.id);
    assert.equal(response.json.tier, 'gold');
  });

  test('missing token → 401 with WWW-Authenticate', async () => {
    const response = await api('GET', '/me');
    expectProblem(response, 401, 'unauthorized');
    assert.equal(response.json.detail, 'Missing bearer token.');
  });

  test('non-bearer scheme → 401 invalid token', async () => {
    const response = await api('GET', '/me', { headers: { authorization: 'Basic YWxhZGRpbjpvcGVuc2VzYW1l' } });
    expectProblem(response, 401, 'unauthorized');
    assert.equal(response.json.detail, 'Invalid or expired bearer token.');
  });

  test('tampered signature → 401', async () => {
    const token = await tokenFor(CUSTOMER_1);
    const tampered = `${token.slice(0, -2)}${token.endsWith('AA') ? 'BB' : 'AA'}`;
    expectProblem(await api('GET', '/me', { token: tampered }), 401, 'unauthorized');
  });

  test('token signed with another secret → 401', async () => {
    const foreign = new TokenService({ secret: 'another-secret', ttlSeconds: 3600, issuer: API.jwtIssuer, audience: API.jwtAudience });
    expectProblem(await api('GET', '/me', { token: foreign.sign({ id: CUSTOMER_1.id, role: 'customer' }) }), 401, 'unauthorized');
  });

  test('expired token → 401', async () => {
    const expired = tokens.sign({ id: CUSTOMER_1.id, role: 'customer' }, Date.now() - 2 * 3600 * 1000);
    expectProblem(await api('GET', '/me', { token: expired }), 401, 'unauthorized');
  });

  test('locally minted valid token is accepted (shared secret and claims)', async () => {
    const response = await api('GET', '/me', { token: tokens.sign({ id: ADMIN.id, role: 'admin' }) });
    expectJson(response, 200);
    assert.equal(response.json.role, 'admin');
  });
});
