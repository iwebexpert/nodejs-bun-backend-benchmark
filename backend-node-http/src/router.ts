/** Path parameters captured by `:name` segments (percent-decoded). */
export type Params = Record<string, string>;

export interface RouteMatch<THandler> {
  readonly handler: THandler;
  readonly params: Params;
}

interface Route<THandler> {
  readonly method: string;
  readonly segments: readonly string[];
  readonly handler: THandler;
}

/**
 * Minimal router: exact method and path; a `:name` segment captures one non-empty path segment.
 * Routes are tried in registration order. No match (unknown path or method) → `undefined`.
 */
export class Router<THandler> {
  readonly #routes: Route<THandler>[] = [];

  add(method: string, pattern: string, handler: THandler): this {
    this.#routes.push({ method, segments: pattern.split('/'), handler });
    return this;
  }

  match(method: string, pathname: string): RouteMatch<THandler> | undefined {
    const segments = pathname.split('/');
    for (const route of this.#routes) {
      if (route.method !== method || route.segments.length !== segments.length) continue;
      const params = matchSegments(route.segments, segments);
      if (params !== undefined) return { handler: route.handler, params };
    }
    return undefined;
  }
}

function matchSegments(pattern: readonly string[], actual: readonly string[]): Params | undefined {
  const params: Params = {};
  for (const [index, expected] of pattern.entries()) {
    const value = actual[index] ?? '';
    if (expected.startsWith(':')) {
      if (value === '') return undefined;
      params[expected.slice(1)] = decodeSegment(value);
    } else if (expected !== value) {
      return undefined;
    }
  }
  return params;
}

/** Malformed percent-encoding is passed through unchanged; schema validation then rejects it. */
function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
