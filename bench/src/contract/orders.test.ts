import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  ADMIN, CUSTOMER_1, CUSTOMER_WRITER, GOLD_CUSTOMER,
  api, expectFieldError, expectJson, expectProblem, keysOf, tokenFor,
} from './client.ts';
import { dataset, expectedPricing, ordersOfCustomer, product, type OracleOrderInput } from './oracle.ts';

const SUMMARY_KEYS = ['createdAt', 'currency', 'id', 'itemCount', 'status', 'totalCents'];
const DETAIL_KEYS = ['couponCode', 'createdAt', 'currency', 'customerId', 'id', 'items', 'pricing', 'shippingAddress', 'shippingMethod', 'status'];
const PRICING_KEYS = ['couponDiscountCents', 'discountCents', 'shippingCents', 'subtotalCents', 'taxCents', 'taxRateBasisPoints', 'tierDiscountCents', 'totalCents', 'volumeDiscountCents'];
const ADDRESS = { fullName: 'Erika Mustermann', line1: 'Hauptstrasse 5', city: 'Berlin', postalCode: '10115', country: 'DE' as const };

/** Products with plenty of stock, picked deterministically for order creation. */
const stocked = dataset.products.filter((p) => p.stock >= 50);
const lowStock = dataset.products.find((p) => p.stock > 0 && p.stock < 10);
const outOfStock = dataset.products.find((p) => p.stock === 0);

function orderBody(items: { productId: number; quantity: number }[], extra: Record<string, unknown> = {}) {
  return { items, shippingMethod: 'standard', shippingAddress: ADDRESS, ...extra };
}

describe('GET /orders', () => {
  test('customer sees only own orders, newest first', async () => {
    const response = await api('GET', '/orders?limit=50', { token: await tokenFor(CUSTOMER_1) });
    expectJson(response, 200);
    const expected = ordersOfCustomer(CUSTOMER_1.id);
    assert.deepEqual(response.json.meta, { page: 1, limit: 50, total: expected.length, totalPages: 1 });
    assert.deepEqual(keysOf(response.json.data[0]), SUMMARY_KEYS);
    assert.deepEqual(response.json.data.map((o: { id: number }) => o.id), expected.map((o) => o.id));
    const first = expected[0];
    assert.ok(first);
    assert.deepEqual(response.json.data[0], {
      id: first.id, status: first.status, itemCount: first.items.reduce((sum, item) => sum + item.quantity, 0),
      totalCents: first.pricing.totalCents, currency: 'EUR', createdAt: first.createdAt,
    });
  });

  test('default limit is 10 and status filter applies', async () => {
    const response = await api('GET', '/orders?status=delivered', { token: await tokenFor(CUSTOMER_1) });
    expectJson(response, 200);
    const expected = ordersOfCustomer(CUSTOMER_1.id).filter((o) => o.status === 'delivered');
    assert.equal(response.json.meta.limit, 10);
    assert.equal(response.json.meta.total, expected.length);
    assert.deepEqual(response.json.data.map((o: { id: number }) => o.id), expected.slice(0, 10).map((o) => o.id));
  });

  test('admin sees all orders', async () => {
    const response = await api('GET', '/orders?limit=5&page=2', { token: await tokenFor(ADMIN) });
    expectJson(response, 200);
    assert.ok(response.json.meta.total >= dataset.orders.length);
    assert.equal(response.json.data.length, 5);
  });

  test('missing token → 401', async () => expectProblem(await api('GET', '/orders'), 401, 'unauthorized'));
  test('limit=51 → 400', async () =>
    expectFieldError(await api('GET', '/orders?limit=51', { token: await tokenFor(CUSTOMER_1) }), 'query', 'limit', 'too_big'));
  test('unknown status → 400', async () =>
    expectFieldError(await api('GET', '/orders?status=lost', { token: await tokenFor(CUSTOMER_1) }), 'query', 'status'));
});

describe('GET /orders/:id', () => {
  const own = ordersOfCustomer(CUSTOMER_1.id)[3];
  const foreign = ordersOfCustomer(CUSTOMER_WRITER.id)[0];

  test('own order → full detail', async () => {
    assert.ok(own);
    const response = await api('GET', `/orders/${own.id}`, { token: await tokenFor(CUSTOMER_1) });
    expectJson(response, 200);
    assert.deepEqual(keysOf(response.json), DETAIL_KEYS);
    assert.deepEqual(response.json, { ...own, currency: 'EUR' });
  });

  test('foreign order → 404 (existence is not leaked)', async () => {
    assert.ok(foreign);
    expectProblem(await api('GET', `/orders/${foreign.id}`, { token: await tokenFor(CUSTOMER_1) }), 404, 'not-found');
  });

  test('admin can read any order', async () => {
    assert.ok(foreign);
    const response = await api('GET', `/orders/${foreign.id}`, { token: await tokenFor(ADMIN) });
    expectJson(response, 200);
    assert.equal(response.json.customerId, CUSTOMER_WRITER.id);
  });

  test('unknown order → 404', async () =>
    expectProblem(await api('GET', '/orders/987654321', { token: await tokenFor(CUSTOMER_1) }), 404, 'not-found'));
  test('invalid id → 400 path:id', async () =>
    expectFieldError(await api('GET', '/orders/x1', { token: await tokenFor(CUSTOMER_1) }), 'path', 'id'));
  test('authentication precedes validation', async () => expectProblem(await api('GET', '/orders/x1'), 401, 'unauthorized'));
});

describe('POST /orders', () => {
  async function create(input: OracleOrderInput, user = CUSTOMER_WRITER) {
    const body = orderBody(input.items, {
      shippingMethod: input.shippingMethod,
      shippingAddress: { ...ADDRESS, country: input.country },
      ...(input.coupon ? { couponCode: input.coupon } : {}),
    });
    return api('POST', '/orders', { token: await tokenFor(user), body });
  }

  test('creates an order with exact integer pricing, Location and pending status', async () => {
    const [a, b] = stocked;
    assert.ok(a && b);
    const input: OracleOrderInput = {
      items: [{ productId: a.id, quantity: 2 }, { productId: b.id, quantity: 12 }],
      tier: 'standard', shippingMethod: 'express', country: 'FR',
    };
    const response = await create(input);
    expectJson(response, 201);
    assert.deepEqual(keysOf(response.json), DETAIL_KEYS);
    assert.deepEqual(keysOf(response.json.pricing), PRICING_KEYS);
    assert.equal(response.headers.get('location'), `/orders/${response.json.id}`);
    assert.equal(response.json.status, 'pending');
    assert.equal(response.json.customerId, CUSTOMER_WRITER.id);
    assert.equal(response.json.couponCode, null);
    assert.deepEqual(response.json.shippingAddress, { ...ADDRESS, country: 'FR' });
    assert.deepEqual(response.json.items, [
      { productId: a.id, sku: a.sku, name: a.name, unitPriceCents: a.priceCents, quantity: 2, lineTotalCents: a.priceCents * 2 },
      { productId: b.id, sku: b.sku, name: b.name, unitPriceCents: b.priceCents, quantity: 12, lineTotalCents: b.priceCents * 12 },
    ]);
    assert.deepEqual(response.json.pricing, expectedPricing(input));
    assert.ok(response.json.pricing.volumeDiscountCents > 0, 'volume discount expected for quantity 12');
    assert.ok(Math.abs(Date.parse(response.json.createdAt) - Date.now()) < 60_000);

    const fetched = await api('GET', `/orders/${response.json.id}`, { token: await tokenFor(CUSTOMER_WRITER) });
    expectJson(fetched, 200);
    assert.deepEqual(fetched.json, response.json);
    const listed = await api('GET', '/orders?limit=1', { token: await tokenFor(CUSTOMER_WRITER) });
    assert.equal(listed.json.data[0].id, response.json.id);
  });

  test('gold tier + percent coupon', async () => {
    const items = stocked.slice(2, 5).map((p) => ({ productId: p.id, quantity: 3 }));
    const input: OracleOrderInput = { items, tier: 'gold', coupon: 'WELCOME10', shippingMethod: 'standard', country: 'SE' };
    const subtotal = items.reduce((sum, item) => sum + product(item.productId).priceCents * item.quantity, 0);
    assert.ok(subtotal >= 5_000, 'fixture must satisfy WELCOME10 minimum');
    const response = await create(input, GOLD_CUSTOMER);
    expectJson(response, 201);
    assert.equal(response.json.couponCode, 'WELCOME10');
    assert.deepEqual(response.json.pricing, expectedPricing(input));
  });

  test('free-shipping coupon waives shipping and optional line2 is preserved', async () => {
    const heavy = stocked.find((p) => p.weightGrams > 9_000);
    assert.ok(heavy);
    const input: OracleOrderInput = {
      items: [{ productId: heavy.id, quantity: 1 }], tier: 'standard', coupon: 'FREESHIP', shippingMethod: 'standard', country: 'US',
    };
    const body = orderBody(input.items, { couponCode: 'FREESHIP', shippingAddress: { ...ADDRESS, line2: 'Apt 3', country: 'US' } });
    const response = await api('POST', '/orders', { token: await tokenFor(CUSTOMER_WRITER), body });
    expectJson(response, 201);
    assert.equal(response.json.pricing.shippingCents, 0);
    assert.equal(response.json.shippingAddress.line2, 'Apt 3');
    assert.deepEqual(response.json.pricing, expectedPricing(input));
  });

  test('admin cannot place orders → 403', async () => {
    const response = await api('POST', '/orders', { token: await tokenFor(ADMIN), body: orderBody([{ productId: 1, quantity: 1 }]) });
    expectProblem(response, 403, 'forbidden');
  });

  test('unknown product → 422 unknown-product', async () => {
    const response = await api('POST', '/orders', {
      token: await tokenFor(CUSTOMER_WRITER), body: orderBody([{ productId: 999_999, quantity: 1 }]),
    });
    expectProblem(response, 422, 'unknown-product');
  });

  test('quantity above stock → 422 insufficient-stock', async () => {
    assert.ok(lowStock && outOfStock);
    const token = await tokenFor(CUSTOMER_WRITER);
    expectProblem(
      await api('POST', '/orders', { token, body: orderBody([{ productId: lowStock.id, quantity: lowStock.stock + 1 }]) }),
      422, 'insufficient-stock',
    );
    expectProblem(
      await api('POST', '/orders', { token, body: orderBody([{ productId: outOfStock.id, quantity: 1 }]) }),
      422, 'insufficient-stock',
    );
  });

  test('coupon business rules → 422', async () => {
    const token = await tokenFor(CUSTOMER_WRITER);
    const cheap = stocked.find((p) => p.priceCents < 1_000);
    assert.ok(cheap);
    const item = [{ productId: cheap.id, quantity: 1 }];
    expectProblem(await api('POST', '/orders', { token, body: orderBody(item, { couponCode: 'NOSUCHCODE' }) }), 422, 'unknown-coupon');
    expectProblem(await api('POST', '/orders', { token, body: orderBody(item, { couponCode: 'SPRING2024' }) }), 422, 'coupon-expired');
    expectProblem(await api('POST', '/orders', { token, body: orderBody(item, { couponCode: 'WELCOME10' }) }), 422, 'coupon-not-applicable');
  });

  test('validation errors are reported with JSON paths', async () => {
    const token = await tokenFor(CUSTOMER_WRITER);
    expectFieldError(
      await api('POST', '/orders', { token, body: orderBody([{ productId: 1, quantity: 1 }, { productId: 1, quantity: 2 }]) }),
      'body', 'items.1.productId', 'custom',
    );
    expectFieldError(await api('POST', '/orders', { token, body: orderBody([{ productId: 1, quantity: 0 }]) }), 'body', 'items.0.quantity', 'too_small');
    expectFieldError(await api('POST', '/orders', { token, body: orderBody([{ productId: 1, quantity: 1.5 }]) }), 'body', 'items.0.quantity', 'invalid_type');
    expectFieldError(await api('POST', '/orders', { token, body: orderBody([]) }), 'body', 'items', 'too_small');
    expectFieldError(
      await api('POST', '/orders', { token, body: orderBody([{ productId: 1, quantity: 1 }], { shippingAddress: { ...ADDRESS, country: 'XX' } }) }),
      'body', 'shippingAddress.country', 'invalid_value',
    );
    expectFieldError(
      await api('POST', '/orders', { token, body: orderBody([{ productId: 1, quantity: 1 }], { giftWrap: true }) }),
      'body', '', 'unrecognized_keys',
    );
    expectFieldError(
      await api('POST', '/orders', { token, body: { items: [{ productId: 1, quantity: 1 }], shippingMethod: 'standard' } }),
      'body', 'shippingAddress', 'invalid_type',
    );
  });

  test('precedence: 401 before 415 before body errors', async () => {
    expectProblem(await api('POST', '/orders', { rawBody: '{', headers: { 'content-type': 'text/plain' } }), 401, 'unauthorized');
    const token = await tokenFor(CUSTOMER_WRITER);
    expectProblem(await api('POST', '/orders', { token, rawBody: '{', headers: { 'content-type': 'text/plain' } }), 415, 'unsupported-media-type');
    expectProblem(await api('POST', '/orders', { token, rawBody: '{', headers: { 'content-type': 'application/json' } }), 400, 'malformed-json');
    const huge = JSON.stringify(orderBody([{ productId: 1, quantity: 1 }], { shippingAddress: { ...ADDRESS, line1: 'x'.repeat(70_000) } }));
    expectProblem(await api('POST', '/orders', { token, rawBody: huge, headers: { 'content-type': 'application/json' } }), 413, 'payload-too-large');
  });
});
