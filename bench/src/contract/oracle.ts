/**
 * Independent test oracle. It reuses the deterministic dataset but NOT the service,
 * pricing or sorting code: expected values are recomputed here with straightforward
 * BigInt arithmetic and plain array operations.
 */
import { createDataset, type Country, type Product } from '@nbb/shared';

export const dataset = createDataset();
export const productsById = new Map(dataset.products.map((product) => [product.id, product]));

export function product(id: number): Product {
  const found = productsById.get(id);
  if (found === undefined) throw new Error(`oracle: no product ${id}`);
  return found;
}

/** Half-even rounding of a/b on BigInt. */
function halfEven(a: bigint, b: bigint): bigint {
  const q = a / b;
  const r2 = (a % b) * 2n;
  if (r2 > b) return q + 1n;
  if (r2 < b) return q;
  return q % 2n === 0n ? q : q + 1n;
}

const VAT: Record<Country, bigint> = {
  AT: 2000n, BE: 2100n, DE: 1900n, ES: 2100n, FR: 2000n, IT: 2200n, NL: 2100n, PL: 2300n, SE: 2500n, US: 0n,
};

export interface OracleOrderInput {
  items: { productId: number; quantity: number }[];
  tier: 'standard' | 'gold';
  coupon?: 'WELCOME10' | 'SAVE5' | 'FREESHIP';
  shippingMethod: 'standard' | 'express';
  country: Country;
}

export function expectedPricing(input: OracleOrderInput) {
  let subtotal = 0n;
  let volume = 0n;
  let grams = 0n;
  for (const item of input.items) {
    const p = product(item.productId);
    const line = BigInt(p.priceCents) * BigInt(item.quantity);
    subtotal += line;
    grams += BigInt(p.weightGrams) * BigInt(item.quantity);
    if (item.quantity >= 10) volume += halfEven(line * 5n, 100n);
  }
  const tier = input.tier === 'gold' ? halfEven((subtotal - volume) * 3n, 100n) : 0n;
  const base = subtotal - volume - tier;
  let coupon = 0n;
  if (input.coupon === 'WELCOME10') coupon = halfEven(base * 10n, 100n);
  if (input.coupon === 'SAVE5') coupon = base < 500n ? base : 500n;
  const discount = volume + tier + coupon;
  const merchandise = subtotal - discount;
  let shipping = 0n;
  if (input.coupon !== 'FREESHIP') {
    shipping = input.shippingMethod === 'express' ? 1499n : merchandise >= 10_000n ? 0n : 499n;
    if (grams > 5000n) shipping += ((grams - 5000n + 999n) / 1000n) * 150n;
  }
  const tax = halfEven((merchandise + shipping) * VAT[input.country], 10_000n);
  return {
    subtotalCents: Number(subtotal),
    volumeDiscountCents: Number(volume),
    tierDiscountCents: Number(tier),
    couponDiscountCents: Number(coupon),
    discountCents: Number(discount),
    shippingCents: Number(shipping),
    taxRateBasisPoints: Number(VAT[input.country]),
    taxCents: Number(tax),
    totalCents: Number(merchandise + shipping + tax),
  };
}

export interface ProductFilter {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  q?: string;
  sort?: 'newest' | 'price' | '-price' | 'rating' | '-rating' | 'name' | '-name';
}

export function expectedProductIds(filter: ProductFilter): number[] {
  const needle = filter.q?.toLowerCase();
  const matches = dataset.products.filter(
    (p) =>
      (filter.category === undefined || p.category === filter.category) &&
      (filter.minPrice === undefined || p.priceCents >= filter.minPrice) &&
      (filter.maxPrice === undefined || p.priceCents <= filter.maxPrice) &&
      (filter.inStock === undefined || p.stock > 0 === filter.inStock) &&
      (needle === undefined || p.name.toLowerCase().includes(needle)),
  );
  const byId = (a: Product, b: Product) => a.id - b.id;
  const sorters: Record<NonNullable<ProductFilter['sort']>, (a: Product, b: Product) => number> = {
    newest: (a, b) => b.id - a.id,
    price: (a, b) => a.priceCents - b.priceCents || byId(a, b),
    '-price': (a, b) => b.priceCents - a.priceCents || byId(a, b),
    rating: (a, b) => a.rating - b.rating || byId(a, b),
    '-rating': (a, b) => b.rating - a.rating || byId(a, b),
    name: (a, b) => (a.name === b.name ? byId(a, b) : a.name < b.name ? -1 : 1),
    '-name': (a, b) => (a.name === b.name ? byId(a, b) : a.name > b.name ? -1 : 1),
  };
  return matches.sort(sorters[filter.sort ?? 'newest']).map((p) => p.id);
}

/** Admin stats over the seeded dataset only (valid while no orders were created). */
export function expectedSeededStats() {
  const byStatus: Record<string, number> = { pending: 0, paid: 0, shipped: 0, delivered: 0, cancelled: 0 };
  const quantities = new Map<number, number>();
  let revenue = 0n;
  let revenueOrders = 0n;
  for (const order of dataset.orders) {
    byStatus[order.status] = (byStatus[order.status] ?? 0) + 1;
    if (order.status === 'cancelled') continue;
    revenue += BigInt(order.pricing.totalCents);
    revenueOrders += 1n;
    for (const item of order.items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  const top = [...quantities.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 5);
  return {
    ordersTotal: dataset.orders.length,
    ordersByStatus: byStatus,
    revenueCents: Number(revenue),
    averageOrderValueCents: Number(halfEven(revenue, revenueOrders)),
    topProductIds: top.map(([id]) => id),
  };
}

export function ordersOfCustomer(customerId: number) {
  return dataset.orders.filter((order) => order.customerId === customerId).sort((a, b) => b.id - a.id);
}
