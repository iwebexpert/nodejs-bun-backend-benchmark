import type { HttpResponse } from 'uWebSockets.js';
import { API, Errors } from '@nbb/shared';

const utf8 = new TextDecoder();

/**
 * Collects the request body with uWS' native `collectBody`: chunks are accumulated in C++ and handed
 * over once as a single ArrayBuffer, or as `null` once the body exceeds 64 KiB (uWS discards the rest).
 * `onBody` runs corked and is skipped for aborted requests (the response must not be used after
 * `onAborted`). Registering `onAborted` is mandatory because the response is not sent synchronously.
 */
export function collectBody(res: HttpResponse, onBody: (raw: ArrayBuffer | null) => void): void {
  let aborted = false;
  res.onAborted(() => {
    aborted = true;
  });
  res.collectBody(API.bodyLimitBytes, (raw) => {
    if (aborted) return;
    res.cork(() => onBody(raw));
  });
}

/** 413 for an oversized body (`null`), 400 malformed-json for invalid JSON; primitives pass through to validation. */
export function parseJsonBody(raw: ArrayBuffer | null): unknown {
  if (raw === null) throw Errors.payloadTooLarge();
  try {
    return JSON.parse(utf8.decode(raw));
  } catch {
    throw Errors.malformedJson();
  }
}
