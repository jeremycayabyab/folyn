import { z } from 'zod';
import {
  isValidIsoDate,
  optionalHttpUrlSchema,
  optionalIsoDateSchema,
} from '@/lib/validation/common';

export { isValidIsoDate, optionalIsoDateSchema };

export const MAX_EXPERIENCE_HIGHLIGHTS = 10;
export const MAX_EXPERIENCE_HIGHLIGHT_LENGTH = 240;

export const experienceFormSchema = z
  .object({
    company: z
      .string()
      .trim()
      .min(1, 'Company or organization is required.')
      .max(120, 'Company must be 120 characters or fewer.'),
    role: z
      .string()
      .trim()
      .min(1, 'Role title is required.')
      .max(120, 'Role must be 120 characters or fewer.'),
    location: z
      .string()
      .trim()
      .max(120, 'Location must be 120 characters or fewer.')
      .default(''),
    companyUrl: optionalHttpUrlSchema,
    startDate: z
      .string()
      .trim()
      .min(1, 'Start date is required.')
      .refine(isValidIsoDate, 'Enter a valid start date (YYYY-MM-DD).'),
    endDate: optionalIsoDateSchema,
    isCurrent: z.boolean().default(false),
    description: z
      .string()
      .trim()
      .max(3000, 'Description must be 3000 characters or fewer.')
      .default(''),
    highlights: z
      .array(
        z
          .string()
          .trim()
          .max(
            MAX_EXPERIENCE_HIGHLIGHT_LENGTH,
            `Each highlight must be ${MAX_EXPERIENCE_HIGHLIGHT_LENGTH} characters or fewer.`,
          ),
      )
      .default([])
      .transform((items) => items.filter((item) => item.length > 0))
      .refine(
        (items) => items.length <= MAX_EXPERIENCE_HIGHLIGHTS,
        `You can add up to ${MAX_EXPERIENCE_HIGHLIGHTS} highlights per role.`,
      ),
  })
  .superRefine((data, ctx) => {
    if (!data.isCurrent && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date cannot be earlier than start date.',
      });
    }
  })
  .transform((data) => ({
    ...data,
    endDate: data.isCurrent ? null : data.endDate,
  }));

export const experienceIdSchema = z.string().uuid('Invalid experience ID.');

export const reorderExperienceSchema = z.object({
  experienceId: experienceIdSchema,
  direction: z.enum(['up', 'down']),
});

export type ExperienceFormInput = z.infer<typeof experienceFormSchema>;

export type ExperienceFieldName =
  | 'company'
  | 'role'
  | 'location'
  | 'companyUrl'
  | 'startDate'
  | 'endDate'
  | 'description'
  | 'highlights';

export interface ExperienceActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<ExperienceFieldName, string>>;
}
