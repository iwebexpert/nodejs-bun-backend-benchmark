import { type BeforeApplicationShutdown, Injectable } from '@nestjs/common';

const SHUTDOWN_DEADLINE_MS = 3_000;

/**
 * Lifecycle hook run on SIGTERM/SIGINT before Nest closes the HTTP server. The server waits for
 * connections that are still mid-request (e.g. a client that never finishes its headers); this
 * bounds the shutdown at 3 s, after which the process exits with code 0 anyway.
 */
@Injectable()
export class ShutdownDeadline implements BeforeApplicationShutdown {
  beforeApplicationShutdown(): void {
    setTimeout(() => process.exit(0), SHUTDOWN_DEADLINE_MS).unref();
  }
}
