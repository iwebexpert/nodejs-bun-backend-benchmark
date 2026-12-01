import { serve } from '@hono/node-server';
import { SERVER_TIMEOUTS } from '@nbb/shared';
import type { Listen } from './types.js';

/** Node.js: @hono/node-server adapts node:http requests to the Fetch API handler. */
export const listen: Listen = (app, settings, onListening) => {
  const server = serve(
    {
      fetch: app.fetch,
      hostname: settings.host,
      port: settings.port,
      serverOptions: {
        keepAliveTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs,
        headersTimeout: SERVER_TIMEOUTS.headersTimeoutMs,
        requestTimeout: SERVER_TIMEOUTS.requestTimeoutMs,
      },
    },
    onListening,
  );
  return {
    // Since Node.js 19, close() also closes idle keep-alive connections.
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
};
