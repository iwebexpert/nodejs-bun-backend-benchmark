import type { AnyElysia, ElysiaAdapter } from 'elysia';
import type { ServerSettings } from '@nbb/shared';

export interface RunningServer {
  /** Stops accepting connections and lets in-flight requests finish. */
  stop(): Promise<unknown>;
}

/** Runtime-specific part of the bootstrap, loaded lazily by `server.ts`. */
export interface Runtime {
  /** `undefined` → Elysia's default adapter for the current runtime. */
  readonly adapter: ElysiaAdapter | undefined;
  /** Resolves once the socket is listening. */
  listen(app: AnyElysia, settings: ServerSettings): Promise<RunningServer>;
}
