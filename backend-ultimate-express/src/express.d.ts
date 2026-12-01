import type { Principal } from '@nbb/shared';

declare global {
  namespace Express {
    interface Request {
      /** Set by the `authenticate` middleware. */
      principal?: Principal;
    }
  }
}

export {};
