import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, test } from 'node:test';
import {
  API,
  calculatePricing,
  createDataset,
  extractBearerToken,
  roundHalfEven,
  TokenService,
  type Product,
} from '../dist/index.js';

describe('roundHalfEven', () => {
  test('hand-checked cases', () => {
    assert.equal(roundHalfEven(5, 2), 2); // 2.5 → 2
    assert.equal(roundHalfEven(7, 2), 4); // 3.5 → 4
    assert.equal(roundHalfEven(10, 4), 2); // 2.5 → 2
    assert.equal(roundHalfEven(11, 4), 3); // 2.75 → 3
    assert.equal(roundHalfEven(9, 4), 2); // 2.25 → 2
    assert.equal(roundHalfEven(0, 7), 0);
    assert.equal(roundHalfEven(999_999_999_999, 10_000), 100_000_000); // 99_999_999.9999
  });
});

describe('calculatePricing (hand-computed golden vector)', () => {
  const product = (priceCents: number, weightGrams: number): Product => ({
    id: 1, sku: 'SKU-00001', name: 'P', description: '', category: 'home', priceCents, rating: 4, reviewCount: 0,
    stock: 100, weightGrams, tags: [], createdAt: '2025-01-01T00:00:00.000Z',
  });

  test('volume + gold + percent coupon + express + surcharge + DE VAT', () => {
    // subtotal 1 299×12 + 2 500×1 = 15 588 + 2 500 = 18 088
    // volume 5% of 15 588 = 779.4 → 779; after volume 17 309
    // gold 3% of 17 309 = 519.27 → 519; after tier 16 790
    // WELCOME10 10% of 16 790 = 1 679; discount 779+519+1679 = 2 977; merchandise 15 111
    // weight 400×12 + 1 900 = 6 700 g → 2 started kg over 5 kg → 300; express 1 499 → shipping 1 799
    // VAT 19% of 16 910 = 3 212.9 → 3 213; total 15 111 + 1 799 + 3 213 = 20 123
    const pricing = calculatePricing({
      lines: [
        { product: product(1_299, 400), quantity: 12 },
        { product: product(2_500, 1_900), quantity: 1 },
      ],
      tier: 'gold',
      coupon: { code: 'WELCOME10', kind: 'percent', value: 10, minSubtotalCents: 5_000, validUntil: '2099-01-01T00:00:00.000Z' },
      shippingMethod: 'express',
      country: 'DE',
    });
    assert.deepEqual(pricing, {
      subtotalCents: 18_088,
      volumeDiscountCents: 779,
      tierDiscountCents: 519,
      couponDiscountCents: 1_679,
      discountCents: 2_977,
      shippingCents: 1_799,
      taxRateBasisPoints: 1_900,
      taxCents: 3_213,
      totalCents: 20_123,
    });
  });

  test('free standard shipping from 100.00 merchandise', () => {
    const pricing = calculatePricing({
      lines: [{ product: product(10_000, 100), quantity: 1 }],
      tier: 'standard',
      coupon: null,
      shippingMethod: 'standard',
      country: 'US',
    });
    assert.equal(pricing.shippingCents, 0);
    assert.equal(pricing.totalCents, 10_000);
  });
});

describe('TokenService', () => {
  const tokens = new TokenService({ secret: 's3cret', ttlSeconds: 60, issuer: API.jwtIssuer, audience: API.jwtAudience });
  const now = Date.UTC(2026, 0, 1);

  test('round trip', () => {
    assert.deepEqual(tokens.verify(tokens.sign({ id: 7, role: 'admin' }, now), now), { userId: 7, role: 'admin' });
  });
  test('expiry, tampering and malformed tokens are rejected', () => {
    const token = tokens.sign({ id: 7, role: 'customer' }, now);
    assert.equal(tokens.verify(token, now + 61_000), null);
    assert.equal(tokens.verify(`${token}x`, now), null);
    assert.equal(tokens.verify(token.replace('.', '..'), now), null);
    assert.equal(tokens.verify('a.b', now), null);
  });
  test('bearer extraction', () => {
    assert.equal(extractBearerToken(undefined), undefined);
    assert.equal(extractBearerToken('Basic abc'), null);
    assert.equal(extractBearerToken('bearer a.b.c'), 'a.b.c');
  });
});

describe('dataset', () => {
  test('is deterministic (digest pinned; must be identical on Node.js and Bun)', () => {
    const digest = (value: unknown) =>
      createHash('sha256')
        .update(JSON.stringify(value, (_key, item) => (Buffer.isBuffer(item) ? item.toString('hex') : item)))
        .digest('hex');
    const first = createDataset();
    assert.equal(digest(first), digest(createDataset()));
    assert.equal(first.products.length, 2_000);
    assert.equal(first.users.length, 101);
    assert.equal(first.orders.length, 2_000);
    if (process.env['DATASET_DIGEST'] !== undefined) assert.equal(digest(first), process.env['DATASET_DIGEST']);
  });
});
