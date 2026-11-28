import { z } from 'zod';

export const skillFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Skill name is required.')
    .max(60, 'Skill name must be 60 characters or fewer.'),
  category: z
    .string()
    .trim()
    .max(60, 'Category must be 60 characters or fewer.')
    .transform((val) => val || 'General'),
});

export const skillIdSchema = z.string().uuid('Invalid skill ID.');

export const reorderSkillSchema = z.object({
  skillId: skillIdSchema,
  direction: z.enum(['up', 'down']),
});

export type SkillFormInput = z.infer<typeof skillFormSchema>;

export type SkillFieldName = 'name' | 'category';

export interface SkillActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<SkillFieldName, string>>;
}
