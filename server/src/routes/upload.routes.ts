import { Router } from 'express';
import { uploadAvatar, uploadProjectImage } from '../controllers/upload.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { uploadSingleImage } from '../middleware/upload.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.post('/avatar', requireAuth, uploadSingleImage, asyncHandler(uploadAvatar));
router.post(
  '/project-image',
  requireAuth,
  uploadSingleImage,
  asyncHandler(uploadProjectImage)
);

export default router;
