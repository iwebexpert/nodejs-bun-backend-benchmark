import {
  CATEGORIES,
  COUNTRIES,
  createRandom,
  customerEmail,
  DATASET,
  ORDER_STATUSES,
  SEED_PASSWORDS,
  type Dataset,
  type Random,
} from '@nbb/shared';
import type { WireRequest } from './protocol.ts';

/**
 * Workload model. A scenario is a weighted mix of request generators. The load generator
 * materialises a deterministic, shuffled pool of POOL_SIZE concrete requests with exact
 * proportions, and every connection walks the pool from a different offset.
 */
export const POOL_SIZE = 2_000;

export interface ScenarioContext {
  dataset: Dataset;
  customers: { id: number; token: string }[];
  adminToken: string;
}

interface GeneratedRequest extends Omit<WireRequest, 'endpoint'> {
  endpoint: string;
}

type Generator = (random: Random, context: ScenarioContext) => GeneratedRequest;

const json = { 'content-type': 'application/json' };
const bearer = (token: string): Record<string, string> => ({ authorization: `Bearer ${token}` });
const pickCustomer = (random: Random, context: ScenarioContext) => random.pick(context.customers);

const SEARCH_TERMS = ['steel', 'lamp', 'eco', 'smart', 'wood', 'chair', 'glass', 'kit', 'set', 'mat'] as const;
const PRICE_RANGES = [
  [0, 2_999],
  [1_000, 5_000],
  [3_000, 14_999],
  [15_000, 199_999],
] as const;
const SORTS = ['price', '-price', 'rating', '-rating', 'name', '-name'] as const;

function productListQuery(random: Random): string {
  const params = new URLSearchParams();
  if (random.chance(0.5)) params.set('category', random.pick(CATEGORIES));
  if (random.chance(0.3)) {
    const [min, max] = random.pick(PRICE_RANGES);
    params.set('minPrice', String(min));
    params.set('maxPrice', String(max));
  }
  if (random.chance(0.2)) params.set('q', random.pick(SEARCH_TERMS));
  if (random.chance(0.3)) params.set('inStock', 'true');
  if (random.chance(0.6)) params.set('sort', random.pick(SORTS));
  if (random.chance(0.3)) params.set('page', String(random.int(2, 5)));
  if (random.chance(0.4)) params.set('limit', String(random.pick([10, 50])));
  const query = params.toString();
  return query === '' ? '/products' : `/products?${query}`;
}

function orderBody(random: Random, context: ScenarioContext): string {
  const eligible = context.dataset.products.filter((product) => product.stock >= 12);
  const lineCount = random.int(1, 4);
  const items: { productId: number; quantity: number }[] = [];
  let subtotal = 0;
  while (items.length < lineCount) {
    const product = random.pick(eligible);
    if (items.some((item) => item.productId === product.id)) continue;
    const quantity = random.chance(0.08) ? random.int(10, 12) : random.int(1, 3);
    items.push({ productId: product.id, quantity });
    subtotal += product.priceCents * quantity;
  }
  const roll = random.next();
  const couponCode =
    roll < 0.07 ? 'FREESHIP' : roll < 0.14 && subtotal >= 2_500 ? 'SAVE5' : roll < 0.2 && subtotal >= 5_000 ? 'WELCOME10' : undefined;
  return JSON.stringify({
    items,
    shippingMethod: random.chance(0.3) ? 'express' : 'standard',
    shippingAddress: {
      fullName: 'Load Test Customer',
      line1: `${random.int(1, 300)} Benchmark Street`,
      city: 'Testville',
      postalCode: String(random.int(10_000, 99_999)),
      country: random.pick(COUNTRIES),
    },
    ...(couponCode === undefined ? {} : { couponCode }),
  });
}

const INVALID_ORDER_MUTATIONS: ((body: Record<string, unknown>) => void)[] = [
  (body) => ((body['items'] as { quantity: number }[])[0]!.quantity = 0),
  (body) => ((body['shippingAddress'] as { country: string }).country = 'XX'),
  (body) => delete body['shippingAddress'],
  (body) => (body['giftWrap'] = true),
  (body) => (body['items'] = []),
];

export const GENERATORS = {
  health: () => ({ endpoint: 'GET /health', method: 'GET', path: '/health', headers: {}, expectedStatus: 200 }),

  me: (random, context) => ({
    endpoint: 'GET /me', method: 'GET', path: '/me', headers: bearer(pickCustomer(random, context).token), expectedStatus: 200,
  }),

  login: (random) => ({
    endpoint: 'POST /auth/login',
    method: 'POST',
    path: '/auth/login',
    headers: json,
    body: JSON.stringify({ email: customerEmail(random.int(1, DATASET.customers)), password: SEED_PASSWORDS.customer }),
    expectedStatus: 200,
  }),

  productList: (random) => ({
    endpoint: 'GET /products', method: 'GET', path: productListQuery(random), headers: {}, expectedStatus: 200,
  }),

  productDetail: (random) => ({
    endpoint: 'GET /products/:id', method: 'GET', path: `/products/${random.int(1, DATASET.products)}`, headers: {}, expectedStatus: 200,
  }),

  productMissing: (random) => ({
    endpoint: 'GET /products/:id [404]', method: 'GET', path: `/products/${random.int(10_000, 999_999)}`, headers: {}, expectedStatus: 404,
  }),

  orderList: (random, context) => {
    const params = new URLSearchParams();
    if (random.chance(0.3)) params.set('status', random.pick(ORDER_STATUSES));
    if (random.chance(0.3)) params.set('page', '2');
    if (random.chance(0.3)) params.set('limit', '20');
    const query = params.toString();
    return {
      endpoint: 'GET /orders', method: 'GET', path: query === '' ? '/orders' : `/orders?${query}`,
      headers: bearer(pickCustomer(random, context).token), expectedStatus: 200,
    };
  },

  orderDetail: (random, context) => {
    const customer = pickCustomer(random, context);
    const own = context.dataset.orders.filter((order) => order.customerId === customer.id);
    return {
      endpoint: 'GET /orders/:id', method: 'GET', path: `/orders/${random.pick(own).id}`,
      headers: bearer(customer.token), expectedStatus: 200,
    };
  },

  orderForeign: (random, context) => {
    const customer = pickCustomer(random, context);
    const foreign = context.dataset.orders.filter((order) => order.customerId !== customer.id);
    return {
      endpoint: 'GET /orders/:id [404]', method: 'GET', path: `/orders/${random.pick(foreign).id}`,
      headers: bearer(customer.token), expectedStatus: 404,
    };
  },

  orderCreate: (random, context) => ({
    endpoint: 'POST /orders', method: 'POST', path: '/orders',
    headers: { ...json, ...bearer(pickCustomer(random, context).token) }, body: orderBody(random, context), expectedStatus: 201,
  }),

  orderInvalid: (random, context) => {
    const body = JSON.parse(orderBody(random, context)) as Record<string, unknown>;
    random.pick(INVALID_ORDER_MUTATIONS)(body);
    return {
      endpoint: 'POST /orders [400]', method: 'POST', path: '/orders',
      headers: { ...json, ...bearer(pickCustomer(random, context).token) }, body: JSON.stringify(body), expectedStatus: 400,
    };
  },

  ordersAnonymous: () => ({ endpoint: 'GET /orders [401]', method: 'GET', path: '/orders', headers: {}, expectedStatus: 401 }),

  adminStats: (_random, context) => ({
    endpoint: 'GET /admin/stats', method: 'GET', path: '/admin/stats', headers: bearer(context.adminToken), expectedStatus: 200,
  }),

  adminForbidden: (random, context) => ({
    endpoint: 'GET /admin/stats [403]', method: 'GET', path: '/admin/stats',
    headers: bearer(pickCustomer(random, context).token), expectedStatus: 403,
  }),
} satisfies Record<string, Generator>;

type GeneratorName = keyof typeof GENERATORS;

export interface ScenarioDefinition {
  description: string;
  /** Whether the generator must log in (tokens) before building the request pool. */
  needsAuth: boolean;
  /** Weights in percent; must sum to 100. */
  mix: [GeneratorName, number][];
}

export const SCENARIOS: Record<string, ScenarioDefinition> = {
  health: {
    description: 'Framework floor: routing + trivial JSON, no auth, no validation',
    needsAuth: false,
    mix: [['health', 100]],
  },
  'auth-me': {
    description: 'Bearer JWT verification (HMAC-SHA256) + profile lookup',
    needsAuth: true,
    mix: [['me', 100]],
  },
  catalog: {
    description: 'Public catalog: query validation, filtering, sorting, pagination, DTO mapping',
    needsAuth: false,
    mix: [['productList', 60], ['productDetail', 40]],
  },
  'orders-read': {
    description: 'Authenticated reads with per-customer data scoping',
    needsAuth: true,
    mix: [['orderList', 50], ['orderDetail', 50]],
  },
  'orders-write': {
    description: 'JSON body parsing, nested strict validation, integer pricing, persistence, 201 + Location',
    needsAuth: true,
    mix: [['orderCreate', 100]],
  },
  mixed: {
    description: 'Realistic API traffic: 70% reads, 14% writes, ~11% client errors (400/401/403/404), logins, admin aggregation',
    needsAuth: true,
    mix: [
      ['productList', 25],
      ['productDetail', 15],
      ['me', 10],
      ['orderList', 15],
      ['orderDetail', 10],
      ['orderCreate', 12],
      ['orderInvalid', 3],
      ['orderForeign', 2],
      ['productMissing', 2],
      ['ordersAnonymous', 2],
      ['login', 2],
      ['adminStats', 1],
      ['adminForbidden', 1],
    ],
  },
};

export interface BuiltScenario {
  name: string;
  description: string;
  endpoints: string[];
  requests: WireRequest[];
}

export function buildScenario(name: string, context: ScenarioContext, seed: number): BuiltScenario {
  const definition = SCENARIOS[name];
  if (definition === undefined) throw new Error(`Unknown scenario "${name}". Known: ${Object.keys(SCENARIOS).join(', ')}`);
  const totalWeight = definition.mix.reduce((sum, [, weight]) => sum + weight, 0);
  if (totalWeight !== 100) throw new Error(`Scenario ${name} weights sum to ${totalWeight}, expected 100`);

  const random = createRandom(seed);
  const generated: GeneratedRequest[] = [];
  for (const [generatorName, weight] of definition.mix) {
    const generator: Generator = GENERATORS[generatorName] as Generator;
    const count = (POOL_SIZE * weight) / 100;
    for (let index = 0; index < count; index++) generated.push(generator(random, context));
  }
  // Deterministic Fisher–Yates shuffle so endpoint classes are interleaved.
  for (let index = generated.length - 1; index > 0; index--) {
    const swap = random.int(0, index);
    [generated[index], generated[swap]] = [generated[swap] as GeneratedRequest, generated[index] as GeneratedRequest];
  }

  const endpoints = [...new Set(generated.map((request) => request.endpoint))].sort();
  const endpointIndex = new Map(endpoints.map((endpoint, index) => [endpoint, index]));
  return {
    name,
    description: definition.description,
    endpoints,
    requests: generated.map((request) => ({ ...request, endpoint: endpointIndex.get(request.endpoint) as number })),
  };
}
