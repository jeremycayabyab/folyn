import { z } from 'zod';
import type { SocialPlatform } from '@/db/schema';
import { sanitizeUrl } from '@/lib/utils/url';

export const SOCIAL_PLATFORMS = [
  { value: 'github', label: 'GitHub' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'x', label: 'X / Twitter' },
  { value: 'website', label: 'Website' },
  { value: 'email', label: 'Email' },
  { value: 'dribbble', label: 'Dribbble' },
  { value: 'behance', label: 'Behance' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'devto', label: 'DEV' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'custom', label: 'Custom' },
] as const satisfies ReadonlyArray<{ value: SocialPlatform; label: string }>;

const PLATFORM_VALUES = SOCIAL_PLATFORMS.map((p) => p.value) as [
  SocialPlatform,
  ...SocialPlatform[],
];

export const socialLinkUrlSchema = z
  .string()
  .trim()
  .min(1, 'URL is required.')
  .max(2048, 'URL must be 2048 characters or fewer.')
  .refine((val) => sanitizeUrl(val, { allowMailto: true }) !== null, {
    message: 'Enter a valid https://, http://, or mailto: link.',
  })
  .transform((val) => sanitizeUrl(val, { allowMailto: true }) ?? val);

export function getDefaultSocialPlatformLabel(
  platform: SocialPlatform,
): string {
  return (
    SOCIAL_PLATFORMS.find((item) => item.value === platform)?.label ?? 'Link'
  );
}

export const socialLinkFormSchema = z
  .object({
    platform: z.enum(PLATFORM_VALUES, {
      message: 'Select a valid platform.',
    }),
    label: z
      .string()
      .trim()
      .max(80, 'Label must be 80 characters or fewer.')
      .optional()
      .default(''),
    url: socialLinkUrlSchema,
  })
  .superRefine((data, ctx) => {
    if (data.platform === 'custom' && data.label.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['label'],
        message: 'Label is required for custom links.',
      });
    }
  })
  .transform((data) => ({
    ...data,
    label: data.label || getDefaultSocialPlatformLabel(data.platform),
  }));

export const socialLinkIdSchema = z.string().uuid('Invalid social link ID.');

export const reorderSocialLinkSchema = z.object({
  socialLinkId: socialLinkIdSchema,
  direction: z.enum(['up', 'down']),
});

export type SocialLinkFormInput = z.infer<typeof socialLinkFormSchema>;

export type SocialLinkFieldName = 'platform' | 'label' | 'url';

export interface SocialLinkActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<SocialLinkFieldName, string>>;
}
