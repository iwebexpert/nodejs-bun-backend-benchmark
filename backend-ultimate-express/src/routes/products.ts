import { Router } from 'ultimate-express';
import { idParamsSchema, productListQuerySchema, validate, type OrderLab } from '@nbb/shared';

export function createProductsRouter(service: OrderLab): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const query = validate(productListQuerySchema, req.query, 'query');
    res.json(service.listProducts(query));
  });

  router.get('/:id', (req, res) => {
    const { id } = validate(idParamsSchema, req.params, 'path');
    res.json(service.getProduct(id));
  });

  return router;
}
