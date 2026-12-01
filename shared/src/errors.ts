import { API } from './config.js';

export const PROBLEM_CONTENT_TYPE = 'application/problem+json';
export const PROBLEM_TYPE_BASE = 'https://order-lab.example/problems/';

export type RequestPart = 'path' | 'query' | 'body';

export interface FieldError {
  location: RequestPart;
  path: string;
  code: string;
  message: string;
}

/** RFC 9457 problem details. */
export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors?: FieldError[];
}

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;
  readonly errors: FieldError[] | undefined;

  constructor(status: number, code: string, title: string, detail: string, errors?: FieldError[]) {
    super(detail);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.title = title;
    this.errors = errors;
  }

  toProblem(): ProblemDetails {
    const problem: ProblemDetails = {
      type: PROBLEM_TYPE_BASE + this.code,
      title: this.title,
      status: this.status,
      detail: this.message,
    };
    if (this.errors !== undefined) problem.errors = this.errors;
    return problem;
  }
}

export const Errors = {
  validation: (errors: FieldError[]) =>
    new AppError(400, 'validation-error', 'Validation failed', 'The request contains invalid data.', errors),
  malformedJson: () => new AppError(400, 'malformed-json', 'Malformed JSON', 'The request body is not valid JSON.'),
  missingToken: () => new AppError(401, 'unauthorized', 'Unauthorized', 'Missing bearer token.'),
  invalidToken: () => new AppError(401, 'unauthorized', 'Unauthorized', 'Invalid or expired bearer token.'),
  invalidCredentials: () =>
    new AppError(401, 'invalid-credentials', 'Invalid credentials', 'Email or password is incorrect.'),
  forbidden: () => new AppError(403, 'forbidden', 'Forbidden', 'You do not have permission to perform this action.'),
  notFound: (resource: string, id: number) =>
    new AppError(404, 'not-found', 'Not Found', `${resource} ${id} was not found.`),
  routeNotFound: () => new AppError(404, 'not-found', 'Not Found', 'The requested resource was not found.'),
  payloadTooLarge: () =>
    new AppError(413, 'payload-too-large', 'Payload Too Large', `The request body exceeds ${API.bodyLimitBytes} bytes.`),
  unsupportedMediaType: () =>
    new AppError(415, 'unsupported-media-type', 'Unsupported Media Type', 'The request body must be application/json.'),
  businessRule: (code: string, title: string, detail: string) => new AppError(422, code, title, detail),
  internal: () => new AppError(500, 'internal-error', 'Internal Server Error', 'An unexpected error occurred.'),
};

export interface ProblemResponse {
  status: number;
  headers: Record<string, string>;
  body: ProblemDetails;
}

/**
 * Maps any thrown value to the HTTP problem response mandated by the contract.
 * Non-AppError values become 500 and must be logged by the caller.
 */
export function toProblemResponse(error: unknown): ProblemResponse {
  const appError = error instanceof AppError ? error : Errors.internal();
  const headers: Record<string, string> = { 'content-type': PROBLEM_CONTENT_TYPE };
  if (appError.status === 401) headers['www-authenticate'] = `Bearer realm="${API.authRealm}"`;
  return { status: appError.status, headers, body: appError.toProblem() };
}
