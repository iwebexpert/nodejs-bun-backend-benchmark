import { SERVER_TIMEOUTS } from '@nbb/shared';
import type { Listen } from './types.js';

/** Bun: the Hono fetch handler is served natively by Bun.serve. */
export const listen: Listen = (app, settings, onListening) => {
  const server = Bun.serve({
    fetch: app.fetch,
    hostname: settings.host,
    port: settings.port,
    // Bun.serve has a single inactivity timeout (seconds, max 255); headers/request timeouts are not configurable.
    idleTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs / 1_000,
  });
  onListening();
  // stop() closes idle keep-alive connections at once and the others after their in-flight response.
  return { close: () => server.stop() };
};
