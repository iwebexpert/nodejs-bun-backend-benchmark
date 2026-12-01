import * as z from 'zod';
import { CATEGORIES, COUNTRIES, ORDER_STATUSES, PRODUCT_SORTS, SHIPPING_METHODS } from './types.js';

/**
 * Request schemas shared by every implementation (Zod 4, default non-compiled mode).
 * Query/path parameters arrive as strings and are parsed strictly (no implicit coercion):
 * "5" is accepted, "5.0", "1e1", " 5" and "" are rejected.
 * Query objects ignore unknown parameters; JSON bodies reject unknown properties.
 */
const INTEGER_PATTERN = /^\d{1,9}$/;
const ID_PATTERN = /^[1-9]\d{0,8}$/;

function integerParam(min: number, max: number) {
  return z
    .string()
    .regex(INTEGER_PATTERN, 'Expected an integer')
    .transform(Number)
    .pipe(z.number().int().min(min).max(max));
}

export const idParamsSchema = z.object({
  id: z.string().regex(ID_PATTERN, 'Expected a positive integer id').transform(Number),
});

export const productListQuerySchema = z
  .object({
    page: integerParam(1, 1_000).default(1),
    limit: integerParam(1, 100).default(20),
    category: z.enum(CATEGORIES).optional(),
    minPrice: integerParam(0, 100_000_000).optional(),
    maxPrice: integerParam(0, 100_000_000).optional(),
    q: z.string().trim().min(1).max(50).optional(),
    inStock: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
    sort: z.enum(PRODUCT_SORTS).default('newest'),
  })
  .refine((query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice, {
    message: 'minPrice must be less than or equal to maxPrice',
    path: ['minPrice'],
  });

export const orderListQuerySchema = z.object({
  page: integerParam(1, 1_000).default(1),
  limit: integerParam(1, 50).default(10),
  status: z.enum(ORDER_STATUSES).optional(),
});

export const loginBodySchema = z.strictObject({
  email: z.email().max(254),
  password: z.string().min(8).max(128),
});

const shippingAddressSchema = z.strictObject({
  fullName: z.string().trim().min(1).max(100),
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1).max(100),
  postalCode: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$/, 'Invalid postal code'),
  country: z.enum(COUNTRIES),
});

const orderItemSchema = z.strictObject({
  productId: z.int().min(1).max(999_999_999),
  quantity: z.int().min(1).max(100),
});

export const createOrderBodySchema = z.strictObject({
  items: z
    .array(orderItemSchema)
    .min(1)
    .max(20)
    .superRefine((items, ctx) => {
      const seen = new Set<number>();
      items.forEach((item, index) => {
        if (seen.has(item.productId)) {
          ctx.addIssue({ code: 'custom', message: 'Duplicate productId', path: [index, 'productId'] });
        }
        seen.add(item.productId);
      });
    }),
  shippingMethod: z.enum(SHIPPING_METHODS),
  shippingAddress: shippingAddressSchema,
  couponCode: z
    .string()
    .regex(/^[A-Z0-9]{3,20}$/, 'Invalid coupon code format')
    .optional(),
});

export type IdParams = z.output<typeof idParamsSchema>;
export type ProductListQuery = z.output<typeof productListQuerySchema>;
export type OrderListQuery = z.output<typeof orderListQuerySchema>;
export type LoginBody = z.output<typeof loginBodySchema>;
export type CreateOrderBody = z.output<typeof createOrderBodySchema>;
