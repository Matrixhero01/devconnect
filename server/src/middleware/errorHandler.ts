import type { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';
import { AppError, sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode);
    return;
  }

  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image size must be 2MB or less'
        : err.message;
    sendError(res, message, 400);
    return;
  }

  console.error('[Server Error]', err);
  sendError(res, 'An unexpected server error occurred', 500);
}
