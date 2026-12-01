import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { ADMIN, CUSTOMER_1, api, expectJson, expectProblem, keysOf, tokenFor } from './client.ts';
import { expectedSeededStats, product } from './oracle.ts';

describe('GET /admin/stats', () => {
  test('admin receives consistent aggregate statistics', async () => {
    const response = await api('GET', '/admin/stats', { token: await tokenFor(ADMIN) });
    expectJson(response, 200);
    const stats = response.json;
    assert.deepEqual(keysOf(stats), ['averageOrderValueCents', 'currency', 'ordersByStatus', 'ordersTotal', 'revenueCents', 'topProducts']);
    assert.deepEqual(keysOf(stats.ordersByStatus), ['cancelled', 'delivered', 'paid', 'pending', 'shipped']);
    const statusSum = Object.values(stats.ordersByStatus as Record<string, number>).reduce((a, b) => a + b, 0);
    assert.equal(statusSum, stats.ordersTotal);
    assert.equal(stats.topProducts.length, 5);
    for (const top of stats.topProducts) {
      assert.deepEqual(keysOf(top), ['name', 'productId', 'quantity', 'sku']);
      assert.equal(top.sku, product(top.productId).sku);
    }

    const seeded = expectedSeededStats();
    if (stats.ordersTotal === seeded.ordersTotal) {
      // Fresh server: values must match the independent oracle exactly.
      assert.deepEqual(stats.ordersByStatus, seeded.ordersByStatus);
      assert.equal(stats.revenueCents, seeded.revenueCents);
      assert.equal(stats.averageOrderValueCents, seeded.averageOrderValueCents);
      assert.deepEqual(stats.topProducts.map((t: { productId: number }) => t.productId), seeded.topProductIds);
    } else {
      assert.ok(stats.ordersTotal > seeded.ordersTotal);
    }
  });

  test('customer → 403', async () =>
    expectProblem(await api('GET', '/admin/stats', { token: await tokenFor(CUSTOMER_1) }), 403, 'forbidden'));
  test('anonymous → 401', async () => expectProblem(await api('GET', '/admin/stats'), 401, 'unauthorized'));
});
