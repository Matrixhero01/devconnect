import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import type { LoginBody, RegisterBody } from '../schemas/auth.schema.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import {
  OAUTH_STATE_COOKIE_NAME,
  clearAuthCookie,
  clearOAuthStateCookie,
  setAuthCookie,
  setOAuthStateCookie,
  signAuthToken,
  toAuthUserDTO,
} from '../utils/auth.js';

interface GitHubTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GitHubUserProfile {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  html_url: string;
  blog: string | null;
}

interface GitHubEmailEntry {
  email: string;
  primary: boolean;
  verified: boolean;
}

function sanitizeUsername(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 24);
  return cleaned.length >= 3 ? cleaned : `dev${cleaned}`;
}

async function generateUniqueUsername(base: string): Promise<string> {
  const normalized = sanitizeUsername(base);
  const existing = await prisma.user.findUnique({ where: { username: normalized } });
  if (!existing) return normalized;

  for (let i = 0; i < 5; i += 1) {
    const candidate = `${normalized.slice(0, 22)}_${crypto.randomBytes(2).toString('hex')}`;
    const taken = await prisma.user.findUnique({ where: { username: candidate } });
    if (!taken) return candidate;
  }

  return `dev_${crypto.randomBytes(4).toString('hex')}`;
}

export async function register(req: Request, res: Response): Promise<void> {
  const { name, username, email, password } = req.body as RegisterBody;

  const existingEmail = await prisma.user.findUnique({ where: { email } });
  if (existingEmail) {
    throw new AppError('An account with this email already exists', 409);
  }

  const existingUsername = await prisma.user.findUnique({ where: { username } });
  if (existingUsername) {
    throw new AppError('This username is already taken', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      username,
      email,
      passwordHash,
    },
  });

  const token = signAuthToken(user.id);
  setAuthCookie(res, token);

  sendSuccess(res, toAuthUserDTO(user), 'Account created successfully', 201);
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as LoginBody;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.passwordHash) {
    throw new AppError(
      'This account is linked to GitHub. Please sign in with GitHub.',
      400
    );
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signAuthToken(user.id);
  setAuthCookie(res, token);

  sendSuccess(res, toAuthUserDTO(user), 'Signed in successfully');
}

export async function logout(_req: Request, res: Response): Promise<void> {
  clearAuthCookie(res);
  sendSuccess(res, null, 'Signed out successfully');
}

export async function getCurrentUser(req: Request, res: Response): Promise<void> {
  sendSuccess(res, req.user ?? null, 'Authenticated user loaded');
}

export async function githubRedirect(_req: Request, res: Response): Promise<void> {
  if (!env.githubClientId || !env.githubClientSecret) {
    throw new AppError(
      'GitHub OAuth is not configured on the server yet. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to server/.env.',
      503
    );
  }

  const state = crypto.randomBytes(24).toString('hex');
  setOAuthStateCookie(res, state);

  const params = new URLSearchParams({
    client_id: env.githubClientId,
    redirect_uri: env.githubCallbackUrl,
    scope: 'read:user user:email',
    state,
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}

export async function githubCallback(req: Request, res: Response): Promise<void> {
  const { code, state } = req.query;
  const savedState = req.cookies?.[OAUTH_STATE_COOKIE_NAME];
  clearOAuthStateCookie(res);

  if (
    typeof code !== 'string' ||
    typeof state !== 'string' ||
    typeof savedState !== 'string' ||
    state !== savedState
  ) {
    res.redirect(`${env.clientUrl}/login?error=invalid_oauth_state`);
    return;
  }

  if (!env.githubClientId || !env.githubClientSecret) {
    res.redirect(`${env.clientUrl}/login?error=github_not_configured`);
    return;
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: env.githubClientId,
        client_secret: env.githubClientSecret,
        code,
        redirect_uri: env.githubCallbackUrl,
      }),
    });

    const tokenData = (await tokenRes.json()) as GitHubTokenResponse;
    if (!tokenData.access_token) {
      res.redirect(`${env.clientUrl}/login?error=github_token_failed`);
      return;
    }

    const ghHeaders = {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'DevConnect-App',
    };

    const profileRes = await fetch('https://api.github.com/user', { headers: ghHeaders });
    if (!profileRes.ok) {
      res.redirect(`${env.clientUrl}/login?error=github_profile_failed`);
      return;
    }

    const ghUser = (await profileRes.json()) as GitHubUserProfile;
    let email = ghUser.email?.toLowerCase() ?? null;

    if (!email) {
      const emailsRes = await fetch('https://api.github.com/user/emails', {
        headers: ghHeaders,
      });
      if (emailsRes.ok) {
        const emails = (await emailsRes.json()) as GitHubEmailEntry[];
        const primaryVerified = emails.find((item) => item.primary && item.verified);
        const anyVerified = emails.find((item) => item.verified);
        email = (primaryVerified ?? anyVerified)?.email.toLowerCase() ?? null;
      }
    }

    if (!email) {
      res.redirect(`${env.clientUrl}/login?error=github_email_unavailable`);
      return;
    }

    const githubId = String(ghUser.id);
    let user = await prisma.user.findUnique({ where: { githubId } });

    if (!user) {
      const existingByEmail = await prisma.user.findUnique({ where: { email } });
      if (existingByEmail) {
        user = await prisma.user.update({
          where: { id: existingByEmail.id },
          data: {
            githubId,
            avatarUrl: existingByEmail.avatarUrl ?? ghUser.avatar_url,
            githubUrl: existingByEmail.githubUrl ?? ghUser.html_url,
            bio: existingByEmail.bio ?? ghUser.bio,
            location: existingByEmail.location ?? ghUser.location,
            websiteUrl: existingByEmail.websiteUrl ?? (ghUser.blog || null),
          },
        });
      } else {
        const username = await generateUniqueUsername(ghUser.login);
        user = await prisma.user.create({
          data: {
            email,
            username,
            name: ghUser.name || ghUser.login,
            githubId,
            avatarUrl: ghUser.avatar_url,
            bio: ghUser.bio,
            location: ghUser.location,
            githubUrl: ghUser.html_url,
            websiteUrl: ghUser.blog || null,
          },
        });
      }
    }

    const token = signAuthToken(user.id);
    setAuthCookie(res, token);

    res.redirect(`${env.clientUrl}/`);
  } catch (error) {
    console.error('[GitHub OAuth Error]', error);
    res.redirect(`${env.clientUrl}/login?error=github_oauth_failed`);
  }
}
