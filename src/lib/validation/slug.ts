import { z } from 'zod';
import {
  isReservedSlug,
  USERNAME_SLUG_REGEX,
} from '@/lib/tenancy/reserved-slugs';

export const usernameSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters.')
  .max(30, 'Username must be 30 characters or fewer.')
  .refine((val) => !val.includes('--'), {
    message: 'Username cannot contain consecutive hyphens.',
  })
  .refine((val) => USERNAME_SLUG_REGEX.test(val), {
    message:
      'Use lowercase letters, numbers, and single hyphens (cannot start or end with a hyphen).',
  })
  .refine((val) => !isReservedSlug(val), {
    message: 'This username is reserved. Please choose another.',
  });

export const claimSlugSchema = z.object({
  username: usernameSlugSchema,
  displayName: z
    .string()
    .trim()
    .max(100, 'Display name must be 100 characters or fewer.')
    .default(''),
});

export type ClaimSlugInput = z.infer<typeof claimSlugSchema>;

export interface ClaimSlugActionState {
  error?: string;
  fieldErrors?: {
    username?: string;
    displayName?: string;
  };
}
