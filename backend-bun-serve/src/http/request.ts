import { API, Errors, isJsonContentType } from '@nbb/shared';

/** Query parameters as a flat object (a repeated key keeps its last value). */
export function queryOf(req: Request): Record<string, string> {
  const url = req.url;
  const start = url.indexOf('?');
  return start === -1 ? {} : Object.fromEntries(new URLSearchParams(url.slice(start + 1)));
}

/**
 * Reads a JSON request body in contract order: 415 (content type) → 413 (64 KiB) → 400 malformed-json.
 * JSON primitives are returned as parsed values and rejected later by schema validation.
 */
export async function readJsonBody(req: Request): Promise<unknown> {
  if (!isJsonContentType(req.headers.get('content-type'))) throw Errors.unsupportedMediaType();
  const text = await readLimitedText(req);
  try {
    return JSON.parse(text);
  } catch {
    throw Errors.malformedJson();
  }
}

async function readLimitedText(req: Request): Promise<string> {
  const contentLength = req.headers.get('content-length');
  if (contentLength !== null) {
    // HTTP framing guarantees exactly this many body bytes: reject before reading any of them.
    if (Number(contentLength) > API.bodyLimitBytes) throw Errors.payloadTooLarge();
    return req.text();
  }
  if (req.body === null) return '';
  // Chunked body of unknown size: count while streaming and stop at the limit (leaving the loop cancels the stream).
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of req.body) {
    size += chunk.byteLength;
    if (size > API.bodyLimitBytes) throw Errors.payloadTooLarge();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size).toString('utf8');
}
