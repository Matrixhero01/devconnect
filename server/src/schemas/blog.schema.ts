
import { z } from 'zod';

const blogTags = z
  .array(z.string().trim().min(1).max(30))
  .max(8, 'Maximum 8 tags allowed')
  .default([]);

export const createBlogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be at least 5 characters')
    .max(120),
  content: z
    .string()
    .trim()
    .min(50, 'Content must be at least 50 characters')
    .max(50000, 'Content is too long'),
  excerpt: z.string().trim().max(250).optional(),
  tags: blogTags,
  published: z.boolean().optional().default(false),
});

export const updateBlogSchema = z.object({
  title: z.string().trim().min(5).max(120).optional(),
  content: z.string().trim().min(50).max(50000).optional(),
  excerpt: z.string().trim().max(250).optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(8).optional(),
  published: z.boolean().optional(),
});

export type CreateBlogBody = z.infer<typeof createBlogSchema>;
export type UpdateBlogBody = z.infer<typeof updateBlogSchema>;
