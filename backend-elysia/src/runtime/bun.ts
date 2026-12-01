import type { AnyElysia } from 'elysia';
import { SERVER_TIMEOUTS, type ServerSettings } from '@nbb/shared';
import type { RunningServer } from './types.js';

/** Elysia's native Bun adapter: Bun.serve with Elysia routes registered as Bun native `routes`. */
export const adapter = undefined;

export async function listen(app: AnyElysia, settings: ServerSettings): Promise<RunningServer> {
  // Bun.serve binds synchronously. It has no headers/request timeout; `idleTimeout` (seconds,
  // Elysia's default is 30) is the closest equivalent of the keep-alive timeout.
  // `maxRequestBodySize` stays at Bun's default so oversized bodies reach the contract 413.
  app.listen({
    hostname: settings.host,
    port: settings.port,
    idleTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs / 1000,
  });
  return { stop: () => app.stop() };
}
