import { hashPassword } from './auth.js';
import { DATASET, SEED_PASSWORDS } from './config.js';
import { calculatePricing } from './pricing.js';
import { createRandom } from './random.js';
import {
  CATEGORIES,
  COUNTRIES,
  type Category,
  type Country,
  type Coupon,
  type Order,
  type OrderStatus,
  type Product,
  type ShippingMethod,
  type User,
} from './types.js';

/**
 * Deterministic in-memory dataset. Uses only integer arithmetic and basic IEEE
 * operations (no Math.exp/log/sin...), so it is identical on V8 and JavaScriptCore.
 */
export interface Dataset {
  products: Product[];
  users: User[];
  coupons: Coupon[];
  orders: Order[];
}

const ADJECTIVES = [
  'Ergonomic', 'Rustic', 'Sleek', 'Compact', 'Durable', 'Smart', 'Classic', 'Modern',
  'Portable', 'Premium', 'Eco', 'Vintage', 'Wireless', 'Heavy-Duty', 'Ultralight', 'Handcrafted',
] as const;
const MATERIALS = [
  'Steel', 'Wooden', 'Cotton', 'Leather', 'Bamboo', 'Ceramic', 'Glass', 'Carbon',
  'Aluminum', 'Wool', 'Silicone', 'Granite',
] as const;
const NOUNS: Record<Category, readonly string[]> = {
  automotive: ['Floor Mat', 'Phone Mount', 'Seat Cover', 'Tire Gauge', 'Dash Cam'],
  beauty: ['Hair Dryer', 'Face Brush', 'Mirror', 'Comb Set', 'Nail Kit'],
  books: ['Notebook', 'Planner', 'Cookbook', 'Atlas', 'Journal'],
  electronics: ['Headphones', 'Keyboard', 'Speaker', 'Charger', 'Monitor Stand'],
  fashion: ['Backpack', 'Jacket', 'Scarf', 'Wallet', 'Sneakers'],
  garden: ['Planter', 'Hose', 'Shovel', 'Bird Feeder', 'Lantern'],
  grocery: ['Coffee Beans', 'Tea Set', 'Olive Oil', 'Spice Rack', 'Honey Jar'],
  home: ['Chair', 'Lamp', 'Blanket', 'Vase', 'Shelf'],
  sports: ['Yoga Mat', 'Dumbbell', 'Water Bottle', 'Jump Rope', 'Tennis Racket'],
  toys: ['Puzzle', 'Building Kit', 'Plush Bear', 'Toy Car', 'Board Game'],
};
const TAGS = [
  'bestseller', 'new', 'eco', 'limited', 'gift', 'sale',
  'premium', 'bundle', 'imported', 'handmade', 'refurbished', 'exclusive',
] as const;
const TAGLINES = [
  'Built to last and easy to maintain.',
  'A customer favourite for everyday use.',
  'Designed with comfort and efficiency in mind.',
  'Carefully tested for quality and safety.',
  'Lightweight, practical and stylish.',
] as const;
const FIRST_NAMES = ['Alex', 'Maria', 'Jonas', 'Sofia', 'Liam', 'Emma', 'Noah', 'Mila', 'Lucas', 'Anna', 'Leon', 'Clara'] as const;
const LAST_NAMES = ['Schmidt', 'Rossi', 'Novak', 'Garcia', 'Dubois', 'Jansen', 'Kowalski', 'Berg', 'Moreau', 'Weber'] as const;
const STREETS = ['Main Street', 'Market Square', 'Station Road', 'Park Avenue', 'River Lane', 'Oak Street'] as const;
const CITIES: Record<Country, readonly string[]> = {
  AT: ['Vienna', 'Graz'],
  BE: ['Brussels', 'Antwerp'],
  DE: ['Berlin', 'Munich', 'Hamburg'],
  ES: ['Madrid', 'Barcelona'],
  FR: ['Paris', 'Lyon'],
  IT: ['Rome', 'Milan'],
  NL: ['Amsterdam', 'Utrecht'],
  PL: ['Warsaw', 'Krakow'],
  SE: ['Stockholm', 'Gothenburg'],
  US: ['New York', 'Austin'],
};

const PRODUCTS_EPOCH = Date.UTC(2025, 0, 1);
const USERS_EPOCH = Date.UTC(2025, 2, 1);
const ORDERS_EPOCH = Date.UTC(2025, 5, 1);
const MINUTE = 60_000;

export const SEED_COUPONS: readonly Coupon[] = [
  { code: 'WELCOME10', kind: 'percent', value: 10, minSubtotalCents: 5_000, validUntil: '2099-12-31T23:59:59.000Z' },
  { code: 'SAVE5', kind: 'fixed', value: 500, minSubtotalCents: 2_500, validUntil: '2099-12-31T23:59:59.000Z' },
  { code: 'FREESHIP', kind: 'free_shipping', value: 0, minSubtotalCents: 0, validUntil: '2099-12-31T23:59:59.000Z' },
  { code: 'SPRING2024', kind: 'percent', value: 15, minSubtotalCents: 0, validUntil: '2024-06-01T00:00:00.000Z' },
];

export const ADMIN_USER_ID = 1;
export const FIRST_CUSTOMER_ID = 2;

export function customerEmail(index: number): string {
  return `customer${String(index).padStart(3, '0')}@example.com`;
}

function generatePrice(random: ReturnType<typeof createRandom>): number {
  const bucket = random.int(1, 100);
  const raw =
    bucket <= 50
      ? random.int(199, 2_999)
      : bucket <= 80
        ? random.int(3_000, 14_999)
        : bucket <= 95
          ? random.int(15_000, 49_999)
          : random.int(50_000, 199_999);
  return Math.floor(raw / 100) * 100 + 99;
}

function generateProducts(random: ReturnType<typeof createRandom>): Product[] {
  const products: Product[] = [];
  for (let id = 1; id <= DATASET.products; id++) {
    const category = random.pick(CATEGORIES);
    const name = `${random.pick(ADJECTIVES)} ${random.pick(MATERIALS)} ${random.pick(NOUNS[category])}`;
    const tagCount = random.int(1, 3);
    const tags: string[] = [];
    while (tags.length < tagCount) {
      const tag = random.pick(TAGS);
      if (!tags.includes(tag)) tags.push(tag);
    }
    products.push({
      id,
      sku: `SKU-${String(id).padStart(5, '0')}`,
      name,
      description: `${name}. ${random.pick(TAGLINES)}`,
      category,
      priceCents: generatePrice(random),
      rating: random.int(10, 50) / 10,
      reviewCount: random.int(0, 5_000),
      stock: random.chance(0.08) ? 0 : random.int(1, 500),
      weightGrams: random.int(50, 15_000),
      tags,
      createdAt: new Date(PRODUCTS_EPOCH + id * 37 * MINUTE).toISOString(),
    });
  }
  return products;
}

function generateUsers(random: ReturnType<typeof createRandom>): User[] {
  const adminSalt = `salt-${ADMIN_USER_ID}`;
  const users: User[] = [
    {
      id: ADMIN_USER_ID,
      email: 'admin@example.com',
      name: 'Ada Admin',
      role: 'admin',
      tier: 'standard',
      createdAt: new Date(USERS_EPOCH).toISOString(),
      passwordSalt: adminSalt,
      passwordHash: hashPassword(SEED_PASSWORDS.admin, adminSalt),
    },
  ];
  for (let index = 1; index <= DATASET.customers; index++) {
    const id = FIRST_CUSTOMER_ID + index - 1;
    const salt = `salt-${id}`;
    users.push({
      id,
      email: customerEmail(index),
      name: `${random.pick(FIRST_NAMES)} ${random.pick(LAST_NAMES)}`,
      role: 'customer',
      tier: index % 5 === 0 ? 'gold' : 'standard',
      createdAt: new Date(USERS_EPOCH + index * 1_440 * MINUTE).toISOString(),
      passwordSalt: salt,
      passwordHash: hashPassword(SEED_PASSWORDS.customer, salt),
    });
  }
  return users;
}

function pickStatus(random: ReturnType<typeof createRandom>): OrderStatus {
  const roll = random.int(1, 100);
  if (roll <= 10) return 'pending';
  if (roll <= 30) return 'paid';
  if (roll <= 50) return 'shipped';
  if (roll <= 90) return 'delivered';
  return 'cancelled';
}

function generateOrders(random: ReturnType<typeof createRandom>, products: Product[], users: User[]): Order[] {
  const orders: Order[] = [];
  const applicableCoupons = SEED_COUPONS.filter((coupon) => coupon.code !== 'SPRING2024');
  for (let index = 0; index < DATASET.seededOrders; index++) {
    const id = index + 1;
    const customer = users[FIRST_CUSTOMER_ID + (index % DATASET.customers) - 1];
    if (customer === undefined) throw new Error('Dataset invariant violated: missing customer');

    const lineCount = random.int(1, 4);
    const lines: { product: Product; quantity: number }[] = [];
    while (lines.length < lineCount) {
      const product = products[random.int(0, products.length - 1)];
      if (product === undefined || lines.some((line) => line.product.id === product.id)) continue;
      const quantity = random.chance(0.05) ? random.int(10, 12) : random.int(1, 3);
      lines.push({ product, quantity });
    }

    const country = random.pick(COUNTRIES);
    const shippingMethod: ShippingMethod = random.chance(0.25) ? 'express' : 'standard';
    const subtotal = lines.reduce((sum, line) => sum + line.product.priceCents * line.quantity, 0);
    let coupon: Coupon | null = null;
    if (random.chance(0.15)) {
      const candidate = random.pick(applicableCoupons);
      if (subtotal >= candidate.minSubtotalCents) coupon = candidate;
    }

    orders.push({
      id,
      customerId: customer.id,
      status: pickStatus(random),
      items: lines.map(({ product, quantity }) => ({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        unitPriceCents: product.priceCents,
        quantity,
        lineTotalCents: product.priceCents * quantity,
      })),
      shippingMethod,
      shippingAddress: {
        fullName: customer.name,
        line1: `${random.int(1, 250)} ${random.pick(STREETS)}`,
        city: random.pick(CITIES[country]),
        postalCode: String(random.int(10_000, 99_999)),
        country,
      },
      couponCode: coupon?.code ?? null,
      pricing: calculatePricing({ lines, tier: customer.tier, coupon, shippingMethod, country }),
      createdAt: new Date(ORDERS_EPOCH + id * 97 * MINUTE).toISOString(),
    });
  }
  return orders;
}

export function createDataset(seed: number = DATASET.seed): Dataset {
  const random = createRandom(seed);
  const products = generateProducts(random);
  const users = generateUsers(random);
  const orders = generateOrders(random, products, users);
  return { products, users, coupons: [...SEED_COUPONS], orders };
}
