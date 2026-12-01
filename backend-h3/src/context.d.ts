import type { Principal } from '@nbb/shared';

declare module 'h3' {
  interface H3EventContext {
    /** Set by the global `requestId` middleware. */
    requestId?: string;
    /** Set by the `authenticate` route middleware. */
    principal?: Principal;
  }
}
