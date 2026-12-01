import type { FastifySchemaCompiler, FastifyTypeProvider } from 'fastify';
import { validate, type RequestPart } from '@nbb/shared';

/** A schema accepted by the shared `validate` (one of the shared Zod 4 request schemas). */
type RequestSchema = Parameters<typeof validate>[0];

/**
 * Type provider: `request.params/query/body` are typed as the output of the shared schema declared
 * in the route's `schema` — exactly the value the validator compiler below stores on the request.
 */
export interface ZodTypeProvider extends FastifyTypeProvider {
  readonly validator: this['schema'] extends infer S extends RequestSchema ? ReturnType<typeof validate<S>> : unknown;
  readonly serializer: unknown;
}

const LOCATIONS = new Map<string, RequestPart>([
  ['params', 'path'],
  ['querystring', 'query'],
  ['body', 'body'],
]);

/**
 * Plugs the shared Zod schemas into Fastify's route validation. A failure returns the shared
 * 400 validation-error AppError, which Fastify forwards unchanged to the error handler.
 */
export const zodValidatorCompiler: FastifySchemaCompiler<RequestSchema> = ({ schema, httpPart, method, url }) => {
  const location = LOCATIONS.get(httpPart ?? '');
  if (location === undefined) throw new Error(`No validation location for "${httpPart}" (${method} ${url})`);
  return (data) => {
    try {
      return { value: validate(schema, data, location) };
    } catch (error) {
      return { error: error as Error };
    }
  };
};
