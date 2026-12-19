import { Router } from 'express';
import {
  getProfileByUsername,
  searchDevelopers,
  updateMyProfile,
} from '../controllers/user.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.js';
import { updateProfileSchema } from '../schemas/user.schema.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', optionalAuth, asyncHandler(searchDevelopers));
router.patch(
  '/me',
  requireAuth,
  validateBody(updateProfileSchema),
  asyncHandler(updateMyProfile)
);
router.get('/:username', optionalAuth, asyncHandler(getProfileByUsername));

export default router;
