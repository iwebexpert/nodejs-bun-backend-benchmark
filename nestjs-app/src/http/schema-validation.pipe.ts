import { type ArgumentMetadata, Injectable, type Paramtype, type PipeTransform } from '@nestjs/common';
import { type RequestPart, validate } from '@nbb/shared';

type SharedSchema = Parameters<typeof validate>[0];

const LOCATIONS: Partial<Record<Paramtype, RequestPart>> = { param: 'path', query: 'query', body: 'body' };

function isSharedSchema(schema: unknown): schema is SharedSchema {
  return typeof (schema as Partial<SharedSchema> | undefined)?.safeParse === 'function';
}

/**
 * Global pipe for Nest 12's `@Param/@Query/@Body({ schema })`: delegates to the shared `validate`
 * with the contract location of the parameter, so the 400 problem is exactly the contract's.
 * Parameters without a schema (e.g. the principal) pass through untouched.
 */
@Injectable()
export class SchemaValidationPipe implements PipeTransform<unknown> {
  transform(value: unknown, { type, schema }: ArgumentMetadata): unknown {
    if (schema === undefined) return value;
    const location = LOCATIONS[type];
    if (location === undefined || !isSharedSchema(schema)) {
      throw new TypeError(`Unsupported schema binding on a "${type}" parameter`);
    }
    return validate(schema, value, location);
  }
}
