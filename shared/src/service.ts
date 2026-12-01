import { extractBearerToken, TokenService, verifyPassword } from './auth.js';
import { API, DEFAULT_JWT_SECRET } from './config.js';
import { createDataset, type Dataset } from './dataset.js';
import { Errors } from './errors.js';
import { calculatePricing, roundHalfEven, type PricingLine } from './pricing.js';
import type { CreateOrderBody, LoginBody, OrderListQuery, ProductListQuery } from './schemas.js';
import {
  ORDER_STATUSES,
  PRODUCT_SORTS,
  type AdminStatsDto,
  type Coupon,
  type LoginResponseDto,
  type Order,
  type OrderDetailDto,
  type OrderStatus,
  type OrderSummaryDto,
  type Page,
  type Principal,
  type Product,
  type ProductDetailDto,
  type ProductSort,
  type ProductSummaryDto,
  type User,
  type UserProfileDto,
} from './types.js';

export interface OrderLabOptions {
  jwtSecret?: string;
  dataset?: Dataset;
  /** Injectable clock for deterministic tests. */
  now?: () => number;
}

const HEALTH = Object.freeze({ status: 'ok' as const });

/**
 * Framework-agnostic application service. Frameworks own routing, middleware,
 * authorization (role checks), body parsing, validation wiring and serialization;
 * this class owns business rules and data scoping only.
 */
export class OrderLab {
  readonly tokens: TokenService;
  readonly #now: () => number;
  readonly #productsById: (Product | undefined)[] = [];
  readonly #searchNames: string[] = [];
  readonly #productsBySort: Record<ProductSort, Product[]>;
  readonly #usersById = new Map<number, User>();
  readonly #usersByEmail = new Map<string, User>();
  readonly #coupons = new Map<string, Coupon>();
  readonly #orders = new Map<number, Order>();
  readonly #seededOrderIds: number[] = [];
  readonly #seededOrderIdsByCustomer = new Map<number, number[]>();
  readonly #createdOrderIds: number[] = [];
  readonly #createdOrderIdsByCustomer = new Map<number, number[]>();
  #nextOrderId: number;

  constructor(options: OrderLabOptions = {}) {
    const dataset = options.dataset ?? createDataset();
    this.#now = options.now ?? Date.now;
    this.tokens = new TokenService({
      secret: options.jwtSecret ?? DEFAULT_JWT_SECRET,
      ttlSeconds: API.tokenTtlSeconds,
      issuer: API.jwtIssuer,
      audience: API.jwtAudience,
    });

    for (const product of dataset.products) {
      this.#productsById[product.id] = product;
      this.#searchNames[product.id] = product.name.toLowerCase();
    }
    this.#productsBySort = buildSortIndexes(dataset.products);
    for (const user of dataset.users) {
      this.#usersById.set(user.id, user);
      this.#usersByEmail.set(user.email, user);
    }
    for (const coupon of dataset.coupons) this.#coupons.set(coupon.code, coupon);
    for (const order of dataset.orders) {
      this.#orders.set(order.id, order);
      this.#seededOrderIds.push(order.id);
      pushToIndex(this.#seededOrderIdsByCustomer, order.customerId, order.id);
    }
    this.#nextOrderId = dataset.orders.reduce((max, order) => Math.max(max, order.id), 0) + 1;
  }

  health(): { status: 'ok' } {
    return HEALTH;
  }

  login(input: LoginBody): LoginResponseDto {
    const user = this.#usersByEmail.get(input.email.toLowerCase());
    if (user === undefined || !verifyPassword(input.password, user.passwordSalt, user.passwordHash)) {
      throw Errors.invalidCredentials();
    }
    return {
      accessToken: this.tokens.sign(user, this.#now()),
      tokenType: 'Bearer',
      expiresIn: this.tokens.ttlSeconds,
      user: toUserProfile(user),
    };
  }

  /** Parses and verifies an Authorization header value. Throws 401 on any problem. */
  authenticate(authorizationHeader: string | null | undefined): Principal {
    const token = extractBearerToken(authorizationHeader);
    if (token === undefined) throw Errors.missingToken();
    const principal = token === null ? null : this.tokens.verify(token, this.#now());
    if (principal === null) throw Errors.invalidToken();
    return principal;
  }

  getProfile(principal: Principal): UserProfileDto {
    const user = this.#usersById.get(principal.userId);
    if (user === undefined) throw Errors.invalidToken();
    return toUserProfile(user);
  }

  listProducts(query: ProductListQuery): Page<ProductSummaryDto> {
    const { page, limit, category, minPrice, maxPrice, inStock } = query;
    const needle = query.q?.toLowerCase();
    const offset = (page - 1) * limit;
    const data: ProductSummaryDto[] = [];
    let total = 0;
    for (const product of this.#productsBySort[query.sort]) {
      if (category !== undefined && product.category !== category) continue;
      if (minPrice !== undefined && product.priceCents < minPrice) continue;
      if (maxPrice !== undefined && product.priceCents > maxPrice) continue;
      if (inStock !== undefined && product.stock > 0 !== inStock) continue;
      if (needle !== undefined && !(this.#searchNames[product.id] ?? '').includes(needle)) continue;
      if (total >= offset && data.length < limit) data.push(toProductSummary(product));
      total++;
    }
    return { data, meta: pageMeta(page, limit, total) };
  }

  getProduct(id: number): ProductDetailDto {
    const product = this.#productsById[id];
    if (product === undefined) throw Errors.notFound('Product', id);
    return toProductDetail(product);
  }

  /** Customers see their own orders; admins see all orders. Newest first. */
  listOrders(principal: Principal, query: OrderListQuery): Page<OrderSummaryDto> {
    const isAdmin = principal.role === 'admin';
    const created = isAdmin ? this.#createdOrderIds : (this.#createdOrderIdsByCustomer.get(principal.userId) ?? []);
    const seeded = isAdmin ? this.#seededOrderIds : (this.#seededOrderIdsByCustomer.get(principal.userId) ?? []);
    const { page, limit, status } = query;
    const offset = (page - 1) * limit;
    const data: OrderSummaryDto[] = [];
    let total = 0;
    const visit = (orderId: number | undefined): void => {
      const order = orderId === undefined ? undefined : this.#orders.get(orderId);
      if (order === undefined || (status !== undefined && order.status !== status)) return;
      if (total >= offset && data.length < limit) data.push(toOrderSummary(order));
      total++;
    };
    for (let index = created.length - 1; index >= 0; index--) visit(created[index]);
    for (let index = seeded.length - 1; index >= 0; index--) visit(seeded[index]);
    return { data, meta: pageMeta(page, limit, total) };
  }

  /** Foreign orders are reported as 404 (not 403) to avoid leaking their existence. */
  getOrder(principal: Principal, id: number): OrderDetailDto {
    const order = this.#orders.get(id);
    if (order === undefined || (principal.role !== 'admin' && order.customerId !== principal.userId)) {
      throw Errors.notFound('Order', id);
    }
    return toOrderDetail(order);
  }

  createOrder(principal: Principal, input: CreateOrderBody): OrderDetailDto {
    const customer = this.#usersById.get(principal.userId);
    if (customer === undefined) throw Errors.invalidToken();

    const lines: PricingLine[] = [];
    let subtotal = 0;
    for (const item of input.items) {
      const product = this.#productsById[item.productId];
      if (product === undefined) {
        throw Errors.businessRule('unknown-product', 'Unknown product', `Product ${item.productId} does not exist.`);
      }
      if (item.quantity > product.stock) {
        throw Errors.businessRule(
          'insufficient-stock',
          'Insufficient stock',
          `Only ${product.stock} unit(s) of product ${product.id} are available.`,
        );
      }
      lines.push({ product, quantity: item.quantity });
      subtotal += product.priceCents * item.quantity;
    }

    const now = this.#now();
    let coupon: Coupon | null = null;
    if (input.couponCode !== undefined) {
      coupon = this.#coupons.get(input.couponCode) ?? null;
      if (coupon === null) {
        throw Errors.businessRule('unknown-coupon', 'Unknown coupon', `Coupon ${input.couponCode} does not exist.`);
      }
      if (Date.parse(coupon.validUntil) < now) {
        throw Errors.businessRule('coupon-expired', 'Coupon expired', `Coupon ${coupon.code} has expired.`);
      }
      if (subtotal < coupon.minSubtotalCents) {
        throw Errors.businessRule(
          'coupon-not-applicable',
          'Coupon not applicable',
          `Coupon ${coupon.code} requires a subtotal of at least ${coupon.minSubtotalCents} cents.`,
        );
      }
    }

    const address = input.shippingAddress;
    const order: Order = {
      id: this.#nextOrderId++,
      customerId: customer.id,
      status: 'pending',
      items: lines.map(({ product, quantity }) => ({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        unitPriceCents: product.priceCents,
        quantity,
        lineTotalCents: product.priceCents * quantity,
      })),
      shippingMethod: input.shippingMethod,
      shippingAddress: {
        fullName: address.fullName,
        line1: address.line1,
        ...(address.line2 === undefined ? {} : { line2: address.line2 }),
        city: address.city,
        postalCode: address.postalCode,
        country: address.country,
      },
      couponCode: coupon?.code ?? null,
      pricing: calculatePricing({
        lines,
        tier: customer.tier,
        coupon,
        shippingMethod: input.shippingMethod,
        country: address.country,
      }),
      createdAt: new Date(now).toISOString(),
    };
    this.#storeCreatedOrder(order);
    return toOrderDetail(order);
  }

  getAdminStats(): AdminStatsDto {
    const ordersByStatus = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0])) as Record<
      OrderStatus,
      number
    >;
    const quantities = new Map<number, number>();
    let revenue = 0;
    let revenueOrders = 0;
    for (const order of this.#orders.values()) {
      ordersByStatus[order.status]++;
      if (order.status === 'cancelled') continue;
      revenue += order.pricing.totalCents;
      revenueOrders++;
      for (const item of order.items) {
        quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
      }
    }
    const topProducts = [...quantities.entries()]
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .slice(0, 5)
      .map(([productId, quantity]) => {
        const product = this.#productsById[productId];
        return { productId, sku: product?.sku ?? '', name: product?.name ?? '', quantity };
      });
    return {
      ordersTotal: this.#orders.size,
      ordersByStatus,
      revenueCents: revenue,
      averageOrderValueCents: revenueOrders === 0 ? 0 : roundHalfEven(revenue, revenueOrders),
      currency: API.currency,
      topProducts,
    };
  }

  #storeCreatedOrder(order: Order): void {
    this.#orders.set(order.id, order);
    this.#createdOrderIds.push(order.id);
    pushToIndex(this.#createdOrderIdsByCustomer, order.customerId, order.id);
    if (this.#createdOrderIds.length <= API.createdOrdersCapacity) return;

    const evictedId = this.#createdOrderIds.shift();
    const evicted = evictedId === undefined ? undefined : this.#orders.get(evictedId);
    if (evicted === undefined) return;
    this.#orders.delete(evicted.id);
    const customerIds = this.#createdOrderIdsByCustomer.get(evicted.customerId);
    // FIFO eviction: the evicted order is always the customer's oldest created order.
    if (customerIds?.[0] === evicted.id) customerIds.shift();
  }
}

function buildSortIndexes(products: readonly Product[]): Record<ProductSort, Product[]> {
  const byIdDesc = [...products].sort((a, b) => b.id - a.id);
  const compareNames = (a: Product, b: Product): number => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  const indexes: Record<ProductSort, Product[]> = {
    newest: byIdDesc,
    price: [...products].sort((a, b) => a.priceCents - b.priceCents || a.id - b.id),
    '-price': [...products].sort((a, b) => b.priceCents - a.priceCents || a.id - b.id),
    rating: [...products].sort((a, b) => a.rating - b.rating || a.id - b.id),
    '-rating': [...products].sort((a, b) => b.rating - a.rating || a.id - b.id),
    name: [...products].sort((a, b) => compareNames(a, b) || a.id - b.id),
    '-name': [...products].sort((a, b) => compareNames(b, a) || a.id - b.id),
  };
  for (const sort of PRODUCT_SORTS) if (indexes[sort].length !== products.length) throw new Error('Bad sort index');
  return indexes;
}

function pushToIndex(index: Map<number, number[]>, key: number, value: number): void {
  const list = index.get(key);
  if (list === undefined) index.set(key, [value]);
  else list.push(value);
}

function pageMeta(page: number, limit: number, total: number) {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

function toUserProfile(user: User): UserProfileDto {
  return { id: user.id, email: user.email, name: user.name, role: user.role, tier: user.tier, createdAt: user.createdAt };
}

function toProductSummary(product: Product): ProductSummaryDto {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    category: product.category,
    priceCents: product.priceCents,
    currency: API.currency,
    rating: product.rating,
    inStock: product.stock > 0,
    tags: product.tags,
  };
}

function toProductDetail(product: Product): ProductDetailDto {
  return {
    ...toProductSummary(product),
    description: product.description,
    reviewCount: product.reviewCount,
    stock: product.stock,
    weightGrams: product.weightGrams,
    createdAt: product.createdAt,
  };
}

function toOrderSummary(order: Order): OrderSummaryDto {
  let itemCount = 0;
  for (const item of order.items) itemCount += item.quantity;
  return {
    id: order.id,
    status: order.status,
    itemCount,
    totalCents: order.pricing.totalCents,
    currency: API.currency,
    createdAt: order.createdAt,
  };
}

function toOrderDetail(order: Order): OrderDetailDto {
  return {
    id: order.id,
    customerId: order.customerId,
    status: order.status,
    items: order.items,
    shippingMethod: order.shippingMethod,
    shippingAddress: order.shippingAddress,
    couponCode: order.couponCode,
    pricing: order.pricing,
    currency: API.currency,
    createdAt: order.createdAt,
  };
}
