import type { Principal } from '@nbb/shared';

/** Typed Hono environment: `principal` is set by the `authenticate` middleware. */
export interface AppEnv {
  Variables: {
    principal: Principal;
  };
}
