import type * as z from 'zod';
import { Errors, type RequestPart } from './errors.js';

/**
 * Validates one request part and returns the parsed value, or throws a 400 AppError.
 * Contract: implementations validate path → query → body and stop at the first failing part.
 */
export function validate<TSchema extends z.ZodType>(
  schema: TSchema,
  input: unknown,
  location: RequestPart,
): z.output<TSchema> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  throw Errors.validation(
    result.error.issues.map((issue) => ({
      location,
      path: issue.path.map(String).join('.'),
      code: issue.code,
      message: issue.message,
    })),
  );
}
