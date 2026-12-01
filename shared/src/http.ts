import { randomUUID } from 'node:crypto';

export const REQUEST_ID_HEADER = 'x-request-id';
const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

/** Echoes a well-formed client request id, otherwise generates a UUID v4. */
export function resolveRequestId(incoming: string | null | undefined): string {
  return incoming && REQUEST_ID_PATTERN.test(incoming) ? incoming : randomUUID();
}

/** True for `application/json` with optional parameters (e.g. `; charset=utf-8`), case-insensitive. */
export function isJsonContentType(value: string | null | undefined): boolean {
  if (!value) return false;
  const separator = value.indexOf(';');
  const mediaType = (separator === -1 ? value : value.slice(0, separator)).trim().toLowerCase();
  return mediaType === 'application/json';
}

/** Server timeouts every implementation applies explicitly (defaults differ between runtimes/frameworks). */
export const SERVER_TIMEOUTS = {
  keepAliveTimeoutMs: 65_000,
  headersTimeoutMs: 66_000,
  requestTimeoutMs: 120_000,
} as const;

export interface ServerSettings {
  host: string;
  port: number;
}

export function readServerSettings(env: Record<string, string | undefined> = process.env): ServerSettings {
  const port = Number(env['PORT'] ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error(`Invalid PORT: ${env['PORT']}`);
  return { host: env['HOST'] ?? '0.0.0.0', port };
}

/** Name of the JavaScript runtime executing this process. */
export function detectRuntime(): string {
  const versions = process.versions as Record<string, string | undefined>;
  return versions['bun'] !== undefined ? `bun ${versions['bun']}` : `node ${process.versions.node}`;
}

/**
 * One machine-readable line the benchmark harness waits for.
 * startupMs = time since runtime start (performance.timeOrigin) until the socket is listening.
 */
export function logReady(framework: string, settings: ServerSettings): void {
  process.stdout.write(
    `${JSON.stringify({
      event: 'ready',
      framework,
      runtime: detectRuntime(),
      pid: process.pid,
      port: settings.port,
      startupMs: Math.round(performance.now() * 100) / 100,
    })}\n`,
  );
}
