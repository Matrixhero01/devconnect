import type { Response } from 'express';
import type { ApiResponse, PaginationMeta } from '@devconnect/shared';

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200,
  meta?: PaginationMeta
): Response<ApiResponse<T>> {
  const payload: ApiResponse<T> = {
    success: true,
    data,
    message,
    ...(meta ? { meta } : {}),
  };
  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  message = 'Internal server error',
  statusCode = 500
): Response<ApiResponse<null>> {
  const payload: ApiResponse<null> = {
    success: false,
    data: null,
    message,
  };
  return res.status(statusCode).json(payload);
}
