export const CATEGORIES = [
  'automotive',
  'beauty',
  'books',
  'electronics',
  'fashion',
  'garden',
  'grocery',
  'home',
  'sports',
  'toys',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const COUNTRIES = ['AT', 'BE', 'DE', 'ES', 'FR', 'IT', 'NL', 'PL', 'SE', 'US'] as const;
export type Country = (typeof COUNTRIES)[number];

export const ORDER_STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const SHIPPING_METHODS = ['standard', 'express'] as const;
export type ShippingMethod = (typeof SHIPPING_METHODS)[number];

export const PRODUCT_SORTS = ['newest', 'price', '-price', 'rating', '-rating', 'name', '-name'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export type Role = 'customer' | 'admin';
export type CustomerTier = 'standard' | 'gold';

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string;
  category: Category;
  priceCents: number;
  rating: number;
  reviewCount: number;
  stock: number;
  weightGrams: number;
  tags: string[];
  createdAt: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  tier: CustomerTier;
  createdAt: string;
  passwordSalt: string;
  passwordHash: Buffer;
}

export type CouponKind = 'percent' | 'fixed' | 'free_shipping';

export interface Coupon {
  code: string;
  kind: CouponKind;
  /** Percent (whole number) for `percent`, cents for `fixed`, ignored for `free_shipping`. */
  value: number;
  minSubtotalCents: number;
  validUntil: string;
}

export interface ShippingAddress {
  fullName: string;
  line1: string;
  line2?: string | undefined;
  city: string;
  postalCode: string;
  country: Country;
}

export interface OrderItem {
  productId: number;
  sku: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface Pricing {
  subtotalCents: number;
  volumeDiscountCents: number;
  tierDiscountCents: number;
  couponDiscountCents: number;
  discountCents: number;
  shippingCents: number;
  taxRateBasisPoints: number;
  taxCents: number;
  totalCents: number;
}

export interface Order {
  id: number;
  customerId: number;
  status: OrderStatus;
  items: OrderItem[];
  shippingMethod: ShippingMethod;
  shippingAddress: ShippingAddress;
  couponCode: string | null;
  pricing: Pricing;
  createdAt: string;
}

export interface Principal {
  userId: number;
  role: Role;
}

/* ---------- Response DTOs (the public API contract) ---------- */

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Page<T> {
  data: T[];
  meta: PageMeta;
}

export interface ProductSummaryDto {
  id: number;
  sku: string;
  name: string;
  category: Category;
  priceCents: number;
  currency: string;
  rating: number;
  inStock: boolean;
  tags: string[];
}

export interface ProductDetailDto extends ProductSummaryDto {
  description: string;
  reviewCount: number;
  stock: number;
  weightGrams: number;
  createdAt: string;
}

export interface UserProfileDto {
  id: number;
  email: string;
  name: string;
  role: Role;
  tier: CustomerTier;
  createdAt: string;
}

export interface LoginResponseDto {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: UserProfileDto;
}

export interface OrderSummaryDto {
  id: number;
  status: OrderStatus;
  itemCount: number;
  totalCents: number;
  currency: string;
  createdAt: string;
}

export interface OrderDetailDto {
  id: number;
  customerId: number;
  status: OrderStatus;
  items: OrderItem[];
  shippingMethod: ShippingMethod;
  shippingAddress: ShippingAddress;
  couponCode: string | null;
  pricing: Pricing;
  currency: string;
  createdAt: string;
}

export interface AdminStatsDto {
  ordersTotal: number;
  ordersByStatus: Record<OrderStatus, number>;
  revenueCents: number;
  averageOrderValueCents: number;
  currency: string;
  topProducts: { productId: number; sku: string; name: string; quantity: number }[];
}
