import { us_listen_socket_close, type us_listen_socket } from 'uWebSockets.js';
import { OrderLab, logReady, readServerSettings } from '@nbb/shared';
import { createApp } from './app.js';

// SERVER_TIMEOUTS cannot be applied: uWS has one fixed HTTP idle timeout (10 s) and no API to change it (see README).
const settings = readServerSettings();
const service = new OrderLab({ jwtSecret: process.env['JWT_SECRET'] });
const app = createApp(service);
let listenSocket: us_listen_socket | null = null;

app.listen(settings.host, settings.port, (socket) => {
  if (socket === false) {
    console.error(`uWebSockets.js could not listen on ${settings.host}:${settings.port}`);
    process.exit(1);
  }
  listenSocket = socket;
  logReady('uWebSockets.js', settings);
});

/**
 * Stop accepting, then close the remaining (keep-alive) connections. Request handling is synchronous
 * apart from body collection, so no handler is mid-flight when the signal is processed.
 */
function shutdown(): void {
  if (listenSocket !== null) us_listen_socket_close(listenSocket);
  listenSocket = null;
  app.close();
  setTimeout(() => process.exit(0), 3_000).unref();
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
