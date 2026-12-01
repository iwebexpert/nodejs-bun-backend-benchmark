import { validator } from 'hono/validator';
import {
  createOrderBodySchema,
  idParamsSchema,
  loginBodySchema,
  orderListQuerySchema,
  productListQuerySchema,
  validate,
} from '@nbb/shared';

/**
 * Hono validators wired to the shared Zod schemas through the shared `validate`, which throws the
 * contract's 400 problem (location, path, Zod issue code, message). Handlers read the parsed
 * values with `c.req.valid(target)`. Middleware order per route gives path → query → body.
 */
export const idParam = validator('param', (value) => validate(idParamsSchema, value, 'path'));
export const productListQuery = validator('query', (value) => validate(productListQuerySchema, value, 'query'));
export const orderListQuery = validator('query', (value) => validate(orderListQuerySchema, value, 'query'));
export const loginBody = validator('json', (value) => validate(loginBodySchema, value, 'body'));
export const createOrderBody = validator('json', (value) => validate(createOrderBodySchema, value, 'body'));
