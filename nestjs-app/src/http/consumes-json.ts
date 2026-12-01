import type { IncomingHttpHeaders } from 'node:http';
import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
  UseInterceptors,
} from '@nestjs/common';
import { Errors, isJsonContentType } from '@nbb/shared';
import type { Observable } from 'rxjs';

/**
 * 415 for request bodies that are not `application/json`; 400 malformed-json for an empty body (not JSON —
 * the Express and Node adapters' parsers turn it into `{}`). An interceptor runs after every guard and
 * before every pipe, which is exactly the contract precedence 401 → 403 → 415 → body → validation.
 */
@Injectable()
export class JsonContentTypeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { headers } = context.switchToHttp().getRequest<{ headers: IncomingHttpHeaders }>();
    if (!isJsonContentType(headers['content-type'])) throw Errors.unsupportedMediaType();
    if (headers['content-length'] === '0') throw Errors.malformedJson();
    return next.handle();
  }
}

/** Marks a route that takes a JSON request body. */
export const ConsumesJson = (): MethodDecorator & ClassDecorator => UseInterceptors(JsonContentTypeInterceptor);
