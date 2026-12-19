import { z } from 'zod';

const optionalNullableUrl = z
  .string()
  .trim()
  .max(300)
  .optional()
  .nullable()
  .transform((val) => (val === '' ? null : val))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL' }
  );

export const createProjectSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(100),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(1500),
  techStack: z
    .array(z.string().trim().min(1).max(30))
    .min(1, 'Add at least one technology')
    .max(12, 'Maximum 12 technologies allowed'),
  liveUrl: optionalNullableUrl,
  repoUrl: optionalNullableUrl,
  imageUrl: optionalNullableUrl,
});

export const updateProjectSchema = createProjectSchema.partial();

export type CreateProjectBody = z.infer<typeof createProjectSchema>;
export type UpdateProjectBody = z.infer<typeof updateProjectSchema>;
