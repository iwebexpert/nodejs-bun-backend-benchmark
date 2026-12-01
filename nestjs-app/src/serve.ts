import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import { SERVER_TIMEOUTS, logReady, readServerSettings } from '@nbb/shared';

/** Adapter-independent part of the bootstrap: timeouts, shutdown hooks, listen, ready line. */
export async function serve(app: INestApplication<Server>, framework: string): Promise<void> {
  const settings = readServerSettings();
  // All three adapters run on a node:http Server (Fastify's own timeout options set the same properties).
  const server = app.getHttpServer();
  server.keepAliveTimeout = SERVER_TIMEOUTS.keepAliveTimeoutMs;
  server.headersTimeout = SERVER_TIMEOUTS.headersTimeoutMs;
  server.requestTimeout = SERVER_TIMEOUTS.requestTimeoutMs;

  // SIGTERM/SIGINT → app.close() (stops listening, closes connections) → process.exit(0).
  app.enableShutdownHooks(['SIGTERM', 'SIGINT'], { useProcessExit: true });
  await app.listen(settings.port, settings.host);
  logReady(framework, settings);
}
