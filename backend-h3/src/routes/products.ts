import { getValidatedQuery, getValidatedRouterParams, H3 } from 'h3';
import { idParamsSchema, productListQuerySchema, type OrderLab } from '@nbb/shared';
import { invalid } from '../validation.js';

/** Mounted at /products (public). */
export function productRoutes(service: OrderLab): H3 {
  return new H3()
    .get('/', async (event) => {
      const query = await getValidatedQuery(event, productListQuerySchema, invalid.query);
      return service.listProducts(query);
    })
    .get('/:id', async (event) => {
      const { id } = await getValidatedRouterParams(event, idParamsSchema, invalid.path);
      return service.getProduct(id);
    });
}
