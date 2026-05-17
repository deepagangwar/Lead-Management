import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import type { AuthenticatedRequest } from '../types';

type RequestPart = 'body' | 'query' | 'params';

export function validate<T>(schema: ZodSchema<T>, part: RequestPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      next(result.error);
      return;
    }

    // Express 5: req.query and req.params are read-only — only body can be reassigned
    if (part === 'body') {
      req.body = result.data;
    } else {
      const authReq = req as AuthenticatedRequest;
      authReq.validated ??= {};
      if (part === 'query') {
        authReq.validated.query = result.data as Record<string, unknown>;
      } else {
        authReq.validated.params = result.data as Record<string, unknown>;
      }
    }

    next();
  };
}
