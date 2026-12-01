import { OrderLab, logReady, readServerSettings } from '@nbb/shared';
import { createApp } from './app.js';

const settings = readServerSettings();
const app = createApp(new OrderLab({ jwtSecret: process.env['JWT_SECRET'] }));

// One dist for every runtime: Bun serves the fetch handler natively, Node.js through @hono/node-server.
const { listen } =
  process.versions.bun === undefined ? await import('./runtime/node.js') : await import('./runtime/bun.js');
const server = listen(app, settings, () => logReady('hono', settings));

function shutdown(): void {
  setTimeout(() => process.exit(0), 3_000).unref();
  void server.close().then(() => process.exit(0));
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
