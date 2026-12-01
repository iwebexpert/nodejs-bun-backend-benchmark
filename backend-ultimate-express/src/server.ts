import { OrderLab, logReady, readServerSettings } from '@nbb/shared';
import { createApp } from './app.js';

const settings = readServerSettings();
const service = new OrderLab({ jwtSecret: process.env['JWT_SECRET'] });

// No node:http server: uWebSockets.js owns the sockets and listen() returns the app itself.
// SERVER_TIMEOUTS cannot be applied — uWS has a fixed 10 s HTTP idle timeout and no
// headers/request timeout settings (see README).
const server = createApp(service).listen(settings.port, settings.host, () => logReady('ultimate-express', settings));

function shutdown(): void {
  // Application.close() → uWS App.close(): closes the listen socket and terminates every open
  // connection at once (uWS has no drain API); the callback runs synchronously afterwards.
  server.close(() => process.exit(0));
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
