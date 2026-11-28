import { z } from 'zod';
import {
  isValidIsoDate,
  optionalHttpUrlSchema,
  optionalIsoDateSchema,
} from '@/lib/validation/common';

export const educationFormSchema = z
  .object({
    institution: z
      .string()
      .trim()
      .min(1, 'Institution is required.')
      .max(140, 'Institution must be 140 characters or fewer.'),
    degree: z
      .string()
      .trim()
      .min(1, 'Degree or program is required.')
      .max(140, 'Degree must be 140 characters or fewer.'),
    fieldOfStudy: z
      .string()
      .trim()
      .max(120, 'Field of study must be 120 characters or fewer.')
      .default(''),
    location: z
      .string()
      .trim()
      .max(120, 'Location must be 120 characters or fewer.')
      .default(''),
    institutionUrl: optionalHttpUrlSchema,
    startDate: z
      .string()
      .trim()
      .min(1, 'Start date is required.')
      .refine(isValidIsoDate, 'Enter a valid start date (YYYY-MM-DD).'),
    endDate: optionalIsoDateSchema,
    isCurrent: z.boolean().default(false),
    gpaOrHonors: z
      .string()
      .trim()
      .max(80, 'GPA or honors must be 80 characters or fewer.')
      .default(''),
    description: z
      .string()
      .trim()
      .max(2000, 'Description must be 2000 characters or fewer.')
      .default(''),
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

export const educationIdSchema = z.string().uuid('Invalid education ID.');

export const reorderEducationSchema = z.object({
  educationId: educationIdSchema,
  direction: z.enum(['up', 'down']),
});

export type EducationFormInput = z.infer<typeof educationFormSchema>;

export type EducationFieldName =
  | 'institution'
  | 'degree'
  | 'fieldOfStudy'
  | 'location'
  | 'institutionUrl'
  | 'startDate'
  | 'endDate'
  | 'gpaOrHonors'
  | 'description';

export interface EducationActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<EducationFieldName, string>>;
}
