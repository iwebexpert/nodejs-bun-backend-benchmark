import { OrderLab, logReady, readServerSettings } from '@nbb/shared';
import { createApp } from './app.js';
import type { Runtime } from './runtime/types.js';

const settings = readServerSettings();
const service = new OrderLab({ jwtSecret: process.env['JWT_SECRET'] });

// One dist for every runtime: native Bun adapter on Bun, @elysiajs/node elsewhere (loaded lazily).
const runtime: Runtime =
  process.versions['bun'] === undefined ? await import('./runtime/node.js') : await import('./runtime/bun.js');
const server = await runtime.listen(createApp(service, runtime.adapter), settings);
logReady('elysia', settings);

function shutdown(): void {
  setTimeout(() => process.exit(0), 3_000).unref();
  server.stop().then(
    () => process.exit(0),
    (error: unknown) => {
      console.error(error);
      process.exit(0);
    },
  );
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
