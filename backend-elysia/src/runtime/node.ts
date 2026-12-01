import { node } from '@elysiajs/node';
import type { AnyElysia } from 'elysia';
import { SERVER_TIMEOUTS, type ServerSettings } from '@nbb/shared';
import type { RunningServer } from './types.js';

/** @elysiajs/node: Elysia's web-standard handler served by srvx on a `node:http` server. */
export const adapter = node();

/** srvx options passed through by the adapter (Elysia types `listen` options as Bun's). */
interface SrvxListenOptions {
  hostname: string;
  port: number;
  /** Shutdown is owned by server.ts (srvx would otherwise install its own SIGINT/SIGTERM handlers). */
  gracefulShutdown: false;
  /** Forwarded to `http.createServer(options)`. */
  node: { keepAliveTimeout: number; headersTimeout: number; requestTimeout: number };
}

/** What the adapter passes to the listen callback: `stop()` closes the srvx server, `raw` is the srvx server. */
interface NodeServerInfo {
  stop(): Promise<void>;
  raw: { ready(): Promise<unknown> };
}

export async function listen(app: AnyElysia, settings: ServerSettings): Promise<RunningServer> {
  const options: SrvxListenOptions = {
    hostname: settings.host,
    port: settings.port,
    gracefulShutdown: false,
    node: {
      keepAliveTimeout: SERVER_TIMEOUTS.keepAliveTimeoutMs,
      headersTimeout: SERVER_TIMEOUTS.headersTimeoutMs,
      requestTimeout: SERVER_TIMEOUTS.requestTimeoutMs,
    },
  };
  // The adapter does not assign `app.server` (so `app.stop()` would throw); the server is only
  // handed to the callback, which runs synchronously before the socket is bound.
  let server: NodeServerInfo | undefined;
  app.listen(options, (info) => {
    server = info as unknown as NodeServerInfo;
  });
  if (server === undefined) throw new Error('@elysiajs/node did not report a server');
  await server.raw.ready();
  return server;
}
