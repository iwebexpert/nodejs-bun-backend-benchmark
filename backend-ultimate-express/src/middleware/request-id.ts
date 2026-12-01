import type { RequestHandler } from 'ultimate-express';
import { REQUEST_ID_HEADER, resolveRequestId } from '@nbb/shared';

export const requestId: RequestHandler = (req, res, next) => {
  const incoming = req.headers[REQUEST_ID_HEADER];
  res.setHeader(REQUEST_ID_HEADER, resolveRequestId(typeof incoming === 'string' ? incoming : undefined));
  next();
};
