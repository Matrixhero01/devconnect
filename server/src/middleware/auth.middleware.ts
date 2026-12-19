import type { AuthUserDTO } from '@devconnect/shared';
import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/apiResponse.js';
import { AUTH_COOKIE_NAME, toAuthUserDTO, verifyAuthToken } from '../utils/auth.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserDTO;
    }
  }
}

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  return null;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      next(new AppError('Authentication required', 401));
      return;
    }

    const payload = verifyAuthToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      next(new AppError('Account no longer exists', 401));
      return;
    }

    req.user = toAuthUserDTO(user);
    next();
  } catch {
    next(new AppError('Invalid or expired session', 401));
  }
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const payload = verifyAuthToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (user) {
      req.user = toAuthUserDTO(user);
    }
  } catch {
    // Ignore invalid tokens on public routes
  }

  next();
}
