import { OrderLab, logReady, readServerSettings } from '@nbb/shared';
import { buildApp } from './app.js';

const settings = readServerSettings();
const service = new OrderLab({ jwtSecret: process.env['JWT_SECRET'] });
const app = buildApp(service);

await app.listen({ port: settings.port, host: settings.host });
logReady('fastify', settings);

/** app.close() stops accepting, closes idle keep-alive connections (forceCloseConnections: 'idle') and waits for in-flight requests. */
function shutdown(): void {
  setTimeout(() => process.exit(0), 3_000).unref();
  app.close().then(
    () => process.exit(0),
    (error: unknown) => {
      console.error(error);
      process.exit(1);
    },
  );
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
