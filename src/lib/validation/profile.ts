import { z } from 'zod';
import type { ThemeKey } from '@/db/schema';
import { optionalHttpUrlSchema } from '@/lib/validation/common';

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

export const updateProfileSchema = z.object({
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
  resumeUrl: optionalHttpUrlSchema,
  contactEmail: optionalEmailSchema,
});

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
  | 'contactEmail';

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
  themeKey: z.enum(['minimal', 'bento']),
});

export interface ThemeActionState {
  error?: string;
  success?: string;
  themeKey?: ThemeKey;
}
