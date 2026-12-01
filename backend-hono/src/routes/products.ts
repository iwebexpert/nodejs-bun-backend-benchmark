import { Hono } from 'hono';
import type { OrderLab } from '@nbb/shared';
import type { AppEnv } from '../env.js';
import { idParam, productListQuery } from '../validators.js';

/** Mounted at /products. */
export function createProductRoutes(service: OrderLab) {
  return new Hono<AppEnv>()
    .get('/', productListQuery, (c) => c.json(service.listProducts(c.req.valid('query'))))
    .get('/:id', idParam, (c) => c.json(service.getProduct(c.req.valid('param').id)));
}
