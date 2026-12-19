import { MAX_IMAGE_UPLOAD_BYTES } from '@devconnect/shared';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type)) {
    return 'Please choose a JPEG, PNG, WebP, or GIF image.';
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return 'Image size must be 2MB or less.';
  }
  return null;
}
