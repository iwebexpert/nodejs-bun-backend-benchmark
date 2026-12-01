import {
  applyDecorators,
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { HttpAdapterHost, Reflector } from '@nestjs/core';
import { type Observable, tap } from 'rxjs';

type LocationResolver = (body: unknown) => string;

const LocationOf = Reflector.createDecorator<LocationResolver>();

/** Sets the `Location` header from the handler's result, through the adapter-agnostic HTTP adapter API. */
@Injectable()
export class LocationInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly adapterHost: HttpAdapterHost,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const resolve = this.reflector.get(LocationOf, context.getHandler());
    const response: unknown = context.switchToHttp().getResponse();
    return next.handle().pipe(tap((body) => this.adapterHost.httpAdapter.setHeader(response, 'location', resolve(body))));
  }
}

/** `@Location((order: OrderDetailDto) => `/orders/${order.id}`)` on a handler that creates a resource. */
export function Location<TBody>(resolve: (body: TBody) => string): MethodDecorator {
  // The resolver only ever receives the result of the handler it decorates, i.e. a TBody.
  return applyDecorators(LocationOf(resolve as LocationResolver), UseInterceptors(LocationInterceptor));
}
