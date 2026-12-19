import { z } from 'zod';

const optionalNullableString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((val) => (val === '' ? null : val));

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

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60).optional(),
  headline: optionalNullableString(120),
  bio: optionalNullableString(600),
  location: optionalNullableString(80),
  githubUrl: optionalNullableUrl,
  websiteUrl: optionalNullableUrl,
  skills: z
    .array(z.string().trim().min(1).max(32))
    .max(20, 'Maximum 20 skills allowed')
    .optional()
    .transform((skills) => {
      if (!skills) return undefined;
      const seen = new Set<string>();
      const unique: string[] = [];
      for (const skill of skills) {
        const key = skill.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(skill);
        }
      }
      return unique;
    }),
});

export type UpdateProfileBody = z.infer<typeof updateProfileSchema>;
