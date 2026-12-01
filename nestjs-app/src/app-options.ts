import type { AppError } from '@nbb/shared';

/** The only adapter-specific input of the application module, supplied by each backend's main.ts. */
export interface OrderLabAppOptions {
  /**
   * Maps the cause of an error the HTTP adapter raised before Nest's request pipeline (its JSON body
   * parser) to a contract error. Nest hands such errors to exception filters as an `HttpException`
   * whose `cause` is the adapter's own error, whose shape differs per adapter.
   */
  mapAdapterError(cause: unknown): AppError | undefined;
}

export const APP_OPTIONS = Symbol('OrderLabAppOptions');
