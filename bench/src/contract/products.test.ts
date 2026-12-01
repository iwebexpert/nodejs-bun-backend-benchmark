import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { api, expectFieldError, expectJson, expectProblem, keysOf } from './client.ts';
import { dataset, expectedProductIds, product, type ProductFilter } from './oracle.ts';

const SUMMARY_KEYS = ['category', 'currency', 'id', 'inStock', 'name', 'priceCents', 'rating', 'sku', 'tags'];
const DETAIL_KEYS = [...SUMMARY_KEYS, 'createdAt', 'description', 'reviewCount', 'stock', 'weightGrams'].sort();

async function list(query: string) {
  const response = await api('GET', `/products${query}`);
  expectJson(response, 200);
  return response.json as { data: { id: number }[]; meta: { page: number; limit: number; total: number; totalPages: number } };
}

async function expectPage(query: string, filter: ProductFilter, page: number, limit: number): Promise<void> {
  const body = await list(query);
  const all = expectedProductIds(filter);
  assert.deepEqual(body.meta, { page, limit, total: all.length, totalPages: Math.ceil(all.length / limit) });
  assert.deepEqual(
    body.data.map((item) => item.id),
    all.slice((page - 1) * limit, page * limit),
  );
}

describe('GET /products', () => {
  test('defaults: page 1, limit 20, newest first, summary DTO', async () => {
    const body = await list('');
    assert.equal(body.data.length, 20);
    assert.deepEqual(keysOf(body.data[0] ?? {}), SUMMARY_KEYS);
    const p = product(2000);
    assert.deepEqual(body.data[0], {
      id: p.id, sku: p.sku, name: p.name, category: p.category, priceCents: p.priceCents,
      currency: 'EUR', rating: p.rating, inStock: p.stock > 0, tags: p.tags,
    });
    await expectPage('', {}, 1, 20);
  });

  test('pagination', async () => expectPage('?page=3&limit=7', {}, 3, 7));
  test('category filter', async () => expectPage('?category=books&limit=50', { category: 'books' }, 1, 50));
  test('price range + sort by price', async () =>
    expectPage('?minPrice=1000&maxPrice=5000&sort=price&limit=30', { minPrice: 1000, maxPrice: 5000, sort: 'price' }, 1, 30));
  test('in-stock filter + rating desc', async () =>
    expectPage('?inStock=false&sort=-rating&limit=100', { inStock: false, sort: '-rating' }, 1, 100));
  test('case-insensitive search + name sort', async () =>
    expectPage('?q=STEEL&sort=name&page=2&limit=10', { q: 'steel', sort: 'name' }, 2, 10));
  test('combined filters + name desc', async () =>
    expectPage(
      '?category=home&inStock=true&minPrice=500&q=lamp&sort=-name&limit=5',
      { category: 'home', inStock: true, minPrice: 500, q: 'lamp', sort: '-name' },
      1,
      5,
    ));
  test('page beyond the end → empty data with correct meta', async () =>
    expectPage('?category=toys&page=999&limit=100', { category: 'toys' }, 999, 100));
  test('unknown query parameters are ignored', async () => expectPage('?utm_source=x&limit=3', {}, 1, 3));

  test('limit=0 → 400 query:limit', async () => expectFieldError(await api('GET', '/products?limit=0'), 'query', 'limit', 'too_small'));
  test('limit=101 → 400 query:limit', async () => expectFieldError(await api('GET', '/products?limit=101'), 'query', 'limit', 'too_big'));
  test('non-integer page → 400 query:page', async () => expectFieldError(await api('GET', '/products?page=1.5'), 'query', 'page'));
  test('empty q → 400 query:q', async () => expectFieldError(await api('GET', '/products?q='), 'query', 'q', 'too_small'));
  test('unknown category → 400', async () =>
    expectFieldError(await api('GET', '/products?category=weapons'), 'query', 'category', 'invalid_value'));
  test('unknown sort → 400', async () => expectFieldError(await api('GET', '/products?sort=price_asc'), 'query', 'sort'));
  test('minPrice > maxPrice → 400 query:minPrice', async () =>
    expectFieldError(await api('GET', '/products?minPrice=500&maxPrice=100'), 'query', 'minPrice', 'custom'));
});

describe('GET /products/:id', () => {
  test('returns the full product DTO', async () => {
    const p = dataset.products[41];
    assert.ok(p);
    const response = await api('GET', `/products/${p.id}`);
    expectJson(response, 200);
    assert.deepEqual(keysOf(response.json), DETAIL_KEYS);
    assert.deepEqual(response.json, {
      id: p.id, sku: p.sku, name: p.name, category: p.category, priceCents: p.priceCents, currency: 'EUR',
      rating: p.rating, inStock: p.stock > 0, tags: p.tags, description: p.description, reviewCount: p.reviewCount,
      stock: p.stock, weightGrams: p.weightGrams, createdAt: p.createdAt,
    });
  });

  test('unknown id → 404', async () => {
    const response = await api('GET', '/products/999999');
    expectProblem(response, 404, 'not-found');
    assert.equal(response.json.detail, 'Product 999999 was not found.');
  });

  test('non-numeric id → 400 path:id', async () => expectFieldError(await api('GET', '/products/abc'), 'path', 'id', 'invalid_format'));
  test('zero id → 400 path:id', async () => expectFieldError(await api('GET', '/products/0'), 'path', 'id'));
});
