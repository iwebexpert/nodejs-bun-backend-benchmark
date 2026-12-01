import { createServer } from 'node:http';
import { OrderLab, SERVER_TIMEOUTS, logReady, readServerSettings } from '@nbb/shared';
import { createApp } from './app.js';

const settings = readServerSettings();
const service = new OrderLab({ jwtSecret: process.env['JWT_SECRET'] });
const server = createServer(createApp(service));
server.keepAliveTimeout = SERVER_TIMEOUTS.keepAliveTimeoutMs;
server.headersTimeout = SERVER_TIMEOUTS.headersTimeoutMs;
server.requestTimeout = SERVER_TIMEOUTS.requestTimeoutMs;

server.listen(settings.port, settings.host, () => logReady('express', settings));

function shutdown(): void {
  server.close(() => process.exit(0));
  server.closeIdleConnections();
  setTimeout(() => process.exit(0), 3_000).unref();
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
