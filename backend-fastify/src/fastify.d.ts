import type { OrderLab, Principal } from '@nbb/shared';

declare module 'fastify' {
  interface FastifyInstance {
    /** Shared application service, decorated once on the root instance. */
    orderLab: OrderLab;
  }
  interface FastifyRequest {
    /** Set by the `authenticate` onRequest hook; `null` on unauthenticated routes. */
    principal: Principal | null;
  }
}

export {};
