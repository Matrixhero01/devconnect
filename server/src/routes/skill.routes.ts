import { Router } from 'express';
import { toggleSkillEndorsement } from '../controllers/skill.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.post('/:skillId/endorse', requireAuth, asyncHandler(toggleSkillEndorsement));

export default router;
