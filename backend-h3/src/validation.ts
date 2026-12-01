import { Errors, type FieldError, type RequestPart } from '@nbb/shared';

/** The parts of a Standard Schema issue the contract needs. Zod passes its own issues through, `code` included. */
interface SchemaIssue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
  readonly code?: unknown;
}

function toFieldError(issue: SchemaIssue, location: RequestPart): FieldError {
  return {
    location,
    path: (issue.path ?? []).map((segment) => String(typeof segment === 'object' ? segment.key : segment)).join('.'),
    code: typeof issue.code === 'string' ? issue.code : 'custom',
    message: issue.message,
  };
}

/**
 * `onError` option for h3's Standard Schema helpers (`getValidatedRouterParams`, `getValidatedQuery`,
 * `readValidatedBody`) used with the shared Zod schemas. It throws the contract's 400 problem
 * (same mapping as the shared `validate`) instead of h3's generic validation HTTPError.
 */
function rejectAs(location: RequestPart) {
  return {
    onError(result: { readonly issues: ReadonlyArray<SchemaIssue> }): never {
      throw Errors.validation(result.issues.map((issue) => toFieldError(issue, location)));
    },
  };
}

/** Validation options per request part, e.g. `getValidatedQuery(event, schema, invalid.query)`. */
export const invalid = {
  path: rejectAs('path'),
  query: rejectAs('query'),
  body: rejectAs('body'),
} as const;
