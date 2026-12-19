import { MAX_IMAGE_UPLOAD_BYTES } from '@devconnect/shared';
import multer from 'multer';
import { AppError } from '../utils/apiResponse.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const uploadSingleImage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_UPLOAD_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError('Only JPEG, PNG, WebP, and GIF images are allowed', 400));
      return;
    }
    cb(null, true);
  },
}).single('image');
