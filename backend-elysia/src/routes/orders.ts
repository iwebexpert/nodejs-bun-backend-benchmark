import { Elysia } from 'elysia';
import { createOrderBodySchema, idParamsSchema, orderListQuerySchema, validate, type OrderLab } from '@nbb/shared';
import { authentication } from '../plugins/authentication.js';
import { jsonBody } from '../plugins/json-body.js';

export const ordersRoutes = (service: OrderLab) =>
  new Elysia({ prefix: '/orders' })
    .use(authentication(service))
    .use(jsonBody)
    .get('/', ({ principal, query }) => service.listOrders(principal, validate(orderListQuerySchema, query, 'query')), {
      auth: true,
    })
    .get('/:id', ({ principal, params }) => service.getOrder(principal, validate(idParamsSchema, params, 'path').id), {
      auth: true,
    })
    .post(
      '/',
      ({ principal, body, set, status }) => {
        const order = service.createOrder(principal, validate(createOrderBodySchema, body, 'body'));
        set.headers.location = `/orders/${order.id}`;
        return status(201, order);
      },
      // Option order is hook order: authenticate + role first, then the body.
      { auth: 'customer', jsonBody: true },
    );
