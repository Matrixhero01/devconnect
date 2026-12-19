import type { AuthUserDTO } from '@devconnect/shared';
import type { User } from '@prisma/client';
import type { CookieOptions, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'devconnect_token';
export const OAUTH_STATE_COOKIE_NAME = 'devconnect_oauth_state';

interface JwtPayload {
  userId: string;
}

export function signAuthToken(userId: string): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign({ userId }, env.jwtSecret, options);
}

export function verifyAuthToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}

function getBaseCookieOptions(): CookieOptions {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getBaseCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, getBaseCookieOptions());
}

export function setOAuthStateCookie(res: Response, state: string): void {
  res.cookie(OAUTH_STATE_COOKIE_NAME, state, {
    ...getBaseCookieOptions(),
    maxAge: 10 * 60 * 1000,
  });
}

export function clearOAuthStateCookie(res: Response): void {
  res.clearCookie(OAUTH_STATE_COOKIE_NAME, getBaseCookieOptions());
}

export function toAuthUserDTO(user: User): AuthUserDTO {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    headline: user.headline,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    location: user.location,
    githubUrl: user.githubUrl,
    websiteUrl: user.websiteUrl,
    hasGithubConnected: Boolean(user.githubId),
    createdAt: user.createdAt.toISOString(),
  };
}
