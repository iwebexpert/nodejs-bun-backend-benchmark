import { Errors, OrderLab, SERVER_TIMEOUTS, logReady, readServerSettings, resolveRequestId } from '@nbb/shared';
import { problem, requestIdOf } from './http/respond.js';
import { createRoutes } from './routes.js';

const settings = readServerSettings();
const service = new OrderLab({ jwtSecret: process.env['JWT_SECRET'] });

const server = Bun.serve({
  hostname: settings.host,
  port: settings.port,
  // Plain 500s instead of Bun's error page, independent of NODE_ENV.
  development: false,
  // Bun has a single per-connection inactivity timer (seconds, max 255) and no separate
  // headers/request timeouts: it is set to the keep-alive timeout (see README).
  idleTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs / 1_000,
  // Bun's own limit answers with an empty, non-contract 413 and closes the connection. It is lifted;
  // readJsonBody enforces the 64 KiB contract limit without buffering more than that.
  maxRequestBodySize: Number.MAX_SAFE_INTEGER,
  routes: createRoutes(service),
  // Unknown paths and unsupported methods on known paths (Bun falls through to fetch for both).
  fetch: (req) => problem(Errors.routeNotFound(), requestIdOf(req)),
  // Safety net only: every route handler maps its own errors (http/respond.ts). The request is not
  // available here, so a fresh request id is generated.
  error: (error) => problem(error, resolveRequestId(undefined)),
});

logReady('bun-serve', settings);

function shutdown(): void {
  setTimeout(() => process.exit(0), 3_000).unref();
  // stop() refuses new connections, closes idle keep-alive connections and lets in-flight requests finish.
  void server.stop().then(() => process.exit(0));
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
