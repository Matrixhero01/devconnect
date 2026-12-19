import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { AppError } from './apiResponse.js';

let isConfigured = false;

function ensureCloudinaryConfigured(): void {
  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    throw new AppError(
      'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to server/.env.',
      503
    );
  }

  if (!isConfigured) {
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
    });
    isConfigured = true;
  }
}

export type ImageUploadKind = 'avatar' | 'project';

export async function uploadImageBuffer(
  buffer: Buffer,
  kind: ImageUploadKind
): Promise<string> {
  ensureCloudinaryConfigured();

  const folder = kind === 'avatar' ? 'devconnect/avatars' : 'devconnect/projects';
  const transformation =
    kind === 'avatar'
      ? [{ width: 600, height: 600, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }]
      : [{ width: 1400, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }];

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation,
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(new AppError('Failed to upload image to Cloudinary', 502));
          return;
        }
        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
}
