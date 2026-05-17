import jwt from 'jsonwebtoken';
import type { NextFunction, Response } from 'express';
import { env } from '../config/env';
import type { AuthenticatedRequest, AuthTokenPayload } from '../types';
import { ApiError } from '../utils/ApiError';

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    next(new ApiError(401, 'Authentication required'));
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AuthTokenPayload;
    req.user = { id: decoded.userId, role: decoded.role };
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired token'));
  }
}
