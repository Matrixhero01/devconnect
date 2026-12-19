import { Router } from 'express';
import {
  getCurrentUser,
  githubCallback,
  githubRedirect,
  login,
  logout,
  register,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.post('/register', validateBody(registerSchema), asyncHandler(register));
router.post('/login', validateBody(loginSchema), asyncHandler(login));
router.post('/logout', asyncHandler(logout));
router.get('/me', requireAuth, asyncHandler(getCurrentUser));
router.get('/github', asyncHandler(githubRedirect));
router.get('/github/callback', asyncHandler(githubCallback));

export default router;
