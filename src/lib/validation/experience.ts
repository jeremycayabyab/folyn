import { z } from 'zod';
import { optionalHttpUrlSchema } from '@/lib/validation/common';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(raw: string): boolean {
  if (!ISO_DATE_REGEX.test(raw)) {
    return false;
  }

  const parts = raw.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

const optionalIsoDateSchema = z
  .string()
  .trim()
  .transform((val) => (val === '' ? null : val))
  .refine((val) => val === null || isValidIsoDate(val), {
    message: 'Enter a valid date (YYYY-MM-DD).',
  });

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
  | 'description';

export interface ExperienceActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<ExperienceFieldName, string>>;
}
