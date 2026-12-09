import { z } from 'zod';
import type { AvailabilityStatus, ThemeKey } from '@/db/schema';
import { getAvatarPresetById } from '@/lib/portfolio/avatar-presets';
import { THEME_KEYS } from '@/lib/portfolio/themes';
import { optionalHttpUrlSchema } from '@/lib/validation/common';

export const AVAILABILITY_STATUSES = [
  'open_to_work',
  'freelance',
  'collaborating',
] as const satisfies readonly AvailabilityStatus[];

export const AVAILABILITY_STATUS_OPTIONS = [
  { value: 'open_to_work', label: 'Open to work' },
  { value: 'freelance', label: 'Available for freelance' },
  { value: 'collaborating', label: 'Open to collaborating' },
] as const satisfies ReadonlyArray<{ value: AvailabilityStatus; label: string }>;

const optionalAvailabilityStatusSchema = z
  .string()
  .trim()
  .default('')
  .transform((val) => (val === '' ? null : val))
  .refine(
    (val): val is AvailabilityStatus | null =>
      val === null ||
      (AVAILABILITY_STATUSES as readonly string[]).includes(val),
    {
      message: 'Select a valid availability status.',
    },
  );

const optionalEmailSchema = z
  .string()
  .trim()
  .max(255, 'Email must be 255 characters or fewer.')
  .transform((val) => (val === '' ? null : val))
  .refine(
    (val) => val === null || z.string().email().safeParse(val).success,
    {
      message: 'Enter a valid email address.',
    },
  );

export const updateProfileSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(1, 'Display name is required.')
      .max(100, 'Display name must be 100 characters or fewer.'),
    headline: z
      .string()
      .trim()
      .max(160, 'Headline must be 160 characters or fewer.')
      .default(''),
    bio: z
      .string()
      .trim()
      .max(2000, 'Bio must be 2000 characters or fewer.')
      .default(''),
    location: z
      .string()
      .trim()
      .max(100, 'Location must be 100 characters or fewer.')
      .default(''),
    resumeUrl: optionalHttpUrlSchema.optional(),
    contactEmail: optionalEmailSchema,
    availabilityStatus: optionalAvailabilityStatusSchema,
    availabilityNote: z
      .string()
      .trim()
      .max(100, 'Availability note must be 100 characters or fewer.')
      .default(''),
  })
  .transform((data) => ({
    ...data,
    availabilityNote: data.availabilityStatus ? data.availabilityNote : '',
  }));

export const updateResumeUrlSchema = z.object({
  resumeUrl: optionalHttpUrlSchema.refine((val) => val !== null, {
    message: 'Enter a valid http:// or https:// resume URL.',
  }),
});

export interface ResumeActionState {
  error?: string;
  success?: string;
  fieldError?: string;
}

export const togglePublishSchema = z.object({
  publish: z.boolean(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export type ProfileFieldName =
  | 'displayName'
  | 'headline'
  | 'bio'
  | 'location'
  | 'resumeUrl'
  | 'contactEmail'
  | 'availabilityStatus'
  | 'availabilityNote';

export interface ProfileActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<ProfileFieldName, string>>;
}

export interface PublishActionState {
  error?: string;
  isPublished?: boolean;
}

export const updateThemeSchema = z.object({
  themeKey: z.enum(THEME_KEYS),
});

export const selectAvatarPresetSchema = z.object({
  presetId: z
    .string()
    .trim()
    .refine((value) => getAvatarPresetById(value) !== null, {
      message: 'Please select a valid built-in avatar.',
    }),
});

export interface ThemeActionState {
  error?: string;
  success?: string;
  themeKey?: ThemeKey;
}
