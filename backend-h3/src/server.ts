import { serve } from 'h3';
import { OrderLab, SERVER_TIMEOUTS, logReady, readServerSettings } from '@nbb/shared';
import { createApp } from './app.js';

const settings = readServerSettings();
const app = createApp(new OrderLab({ jwtSecret: process.env['JWT_SECRET'] }));

// h3's `serve` is srvx: the package exports resolve to the Node.js adapter (node:http) or to
// Bun.serve, so the same dist runs on both runtimes. Options of the other runtime are ignored.
const server = serve(app, {
  port: settings.port,
  hostname: settings.host,
  silent: true, // no srvx banner; logReady prints the harness's ready line
  gracefulShutdown: false, // explicit handler below (srvx's waits in 1 s steps and does not exit)
  node: {
    keepAliveTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs,
    headersTimeout: SERVER_TIMEOUTS.headersTimeoutMs,
    requestTimeout: SERVER_TIMEOUTS.requestTimeoutMs,
  },
  bun: {
    // Bun.serve has a single inactivity timeout (seconds, max 255); headers/request timeouts are not configurable.
    idleTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs / 1_000,
  },
});
await server.ready();
logReady('h3', settings);

function shutdown(): void {
  setTimeout(() => process.exit(0), 3_000).unref();
  // Stops accepting; Node.js closes idle keep-alive connections, Bun.stop() lets in-flight requests finish.
  void server.close().then(() => process.exit(0));
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
