import { Elysia } from 'elysia';
import { API, Errors, isJsonContentType } from '@nbb/shared';

type RequestHeaders = Record<string, string | undefined>;

/**
 * `jsonBody` macro for routes that accept a JSON body.
 *
 * Elysia's own parser runs in the `parse` phase, before any `derive`/`resolve`, so a malformed
 * body would win over 401/403. The contract wants auth → role → 415 → 413 → malformed JSON, so
 * the macro switches Elysia's parser off (`parse: 'none'`) and reads the body in a `resolve`
 * that is registered after the `auth` resolve (macro hooks keep the order of the route options).
 * Bun's own `maxRequestBodySize` is left at its default so the 413 is always a contract problem.
 */
export const jsonBody = new Elysia({ name: 'json-body' }).macro({
  jsonBody: {
    // Same value as the documented route option `parse: 'none'`; Elysia's macro typings only list
    // parser functions, although the composer handles parser names from macros identically.
    parse: 'none' as never,
    async resolve({ request, headers }) {
      return { body: await readJsonBody(request, headers) };
    },
  },
});

async function readJsonBody(request: Request, headers: RequestHeaders): Promise<unknown> {
  if (!isJsonContentType(headers['content-type'])) throw Errors.unsupportedMediaType();
  const declaredLength = headers['content-length'];
  if (declaredLength !== undefined && Number(declaredLength) > API.bodyLimitBytes) throw Errors.payloadTooLarge();
  // A declared length is enforced by the HTTP parser, so the runtime's native reader is safe;
  // chunked bodies are counted while streaming.
  const text = declaredLength !== undefined ? await request.text() : await readChunked(request.body);
  try {
    // Plain JSON.parse: primitives are returned and rejected later by schema validation.
    return JSON.parse(text);
  } catch {
    throw Errors.malformedJson();
  }
}

async function readChunked(body: ReadableStream<Uint8Array> | null): Promise<string> {
  if (body === null) return '';
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of body) {
    size += chunk.byteLength;
    if (size > API.bodyLimitBytes) throw Errors.payloadTooLarge(); // leaving the loop cancels the stream
    chunks.push(chunk);
  }
  return new TextDecoder().decode(Buffer.concat(chunks, size));
}
