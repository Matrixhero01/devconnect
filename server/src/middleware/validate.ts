import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { AppError } from '../utils/apiResponse.js';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const field = firstIssue?.path.join('.');
      const message = field ? `${field}: ${firstIssue.message}` : firstIssue?.message;
      next(new AppError(message || 'Invalid request payload', 400));
      return;
    }

    req.body = result.data;
    next();
  };
}
