import { z } from 'zod';
import type { SkillProficiency } from '@/db/schema';

export const SKILL_PROFICIENCIES = [
  'core',
  'proficient',
  'familiar',
] as const satisfies readonly SkillProficiency[];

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
  proficiency: z
    .string()
    .trim()
    .transform((val) => (val === '' ? null : val))
    .refine(
      (val): val is SkillProficiency | null =>
        val === null ||
        (SKILL_PROFICIENCIES as readonly string[]).includes(val),
      {
        message: 'Select a valid proficiency level.',
      },
    ),
});

export const skillIdSchema = z.string().uuid('Invalid skill ID.');

export const reorderSkillSchema = z.object({
  skillId: skillIdSchema,
  direction: z.enum(['up', 'down']),
});

export type SkillFormInput = z.infer<typeof skillFormSchema>;

export type SkillFieldName = 'name' | 'category' | 'proficiency';

export interface SkillActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<SkillFieldName, string>>;
}
