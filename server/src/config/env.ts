import path from 'node:path';
import dotenv from 'dotenv';

// Load server/.env first, then allow root .env.local (populated by Neon CLI) to supply Neon vars
dotenv.config();
dotenv.config({
  path: path.resolve(process.cwd(), '../.env.local'),
  override: true,
});

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'devconnect_dev_fallback_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  githubClientId: process.env.GITHUB_CLIENT_ID || '',
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || '',
  githubCallbackUrl:
    process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/api/auth/github/callback',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
} as const;
