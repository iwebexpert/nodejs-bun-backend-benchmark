import { createServer } from 'node:http';
import { OrderLab, SERVER_TIMEOUTS, logReady, readServerSettings } from '@nbb/shared';
import { createRequestListener } from './app.js';

const settings = readServerSettings();
const service = new OrderLab({ jwtSecret: process.env['JWT_SECRET'] });

const server = createServer(
  {
    keepAliveTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs,
    headersTimeout: SERVER_TIMEOUTS.headersTimeoutMs,
    requestTimeout: SERVER_TIMEOUTS.requestTimeoutMs,
  },
  createRequestListener(service),
);

server.listen(settings.port, settings.host, () => logReady('node-http', settings));

function shutdown(): void {
  server.close(() => process.exit(0));
  server.closeIdleConnections();
  setTimeout(() => process.exit(0), 3_000).unref();
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
