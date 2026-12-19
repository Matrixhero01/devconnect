import { Router } from 'express';
import {
  createBlog,
  deleteBlog,
  getBlogBySlug,
  listBlogs,
  listMyBlogs,
  updateBlog,
} from '../controllers/blog.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.js';
import { createBlogSchema, updateBlogSchema } from '../schemas/blog.schema.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(listBlogs));
router.get('/mine', requireAuth, asyncHandler(listMyBlogs));
router.get('/:slug', optionalAuth, asyncHandler(getBlogBySlug));
router.post('/', requireAuth, validateBody(createBlogSchema), asyncHandler(createBlog));
router.patch('/:id', requireAuth, validateBody(updateBlogSchema), asyncHandler(updateBlog));
router.delete('/:id', requireAuth, asyncHandler(deleteBlog));

export default router;
