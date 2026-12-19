import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProjectById,
  listProjects,
  updateProject,
} from '../controllers/project.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.js';
import { createProjectSchema, updateProjectSchema } from '../schemas/project.schema.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(listProjects));
router.get('/:id', asyncHandler(getProjectById));
router.post('/', requireAuth, validateBody(createProjectSchema), asyncHandler(createProject));
router.patch(
  '/:id',
  requireAuth,
  validateBody(updateProjectSchema),
  asyncHandler(updateProject)
);
router.delete('/:id', requireAuth, asyncHandler(deleteProject));

export default router;
