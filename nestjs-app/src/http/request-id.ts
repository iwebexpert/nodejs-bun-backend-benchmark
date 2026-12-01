import type { IncomingHttpHeaders } from 'node:http';
import { REQUEST_ID_HEADER, resolveRequestId } from '@nbb/shared';

export function requestIdOf(headers: IncomingHttpHeaders): string {
  const incoming = headers[REQUEST_ID_HEADER];
  return resolveRequestId(typeof incoming === 'string' ? incoming : undefined);
}
