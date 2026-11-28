import { z } from 'zod';
import {
  DEFAULT_SECTION_CONFIG,
  type PortfolioSectionKey,
  type SectionConfig,
  type SectionConfigItem,
} from '@/db/schema';

export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const ACCENT_COLOR_PRESETS = [
  { label: 'Cobalt Blue', value: '#2563eb' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Violet', value: '#7c3aed' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Rose', value: '#e11d48' },
  { label: 'Slate', value: '#334155' },
] as const;

export const SECTION_KEYS = [
  'projects',
  'experiences',
  'educations',
  'certifications',
  'skills',
  'social_links',
] as const satisfies readonly PortfolioSectionKey[];

export const SECTION_LABELS: Record<
  PortfolioSectionKey,
  { title: string; description: string }
> = {
  projects: {
    title: 'Projects',
    description: 'Featured builds, live demos, and imported GitHub repositories.',
  },
  experiences: {
    title: 'Experiences',
    description: 'Work history, roles, dates, and key accomplishments.',
  },
  educations: {
    title: 'Education',
    description: 'Degrees, universities, bootcamps, and academic honors.',
  },
  certifications: {
    title: 'Certifications',
    description:
      'Verified credentials, cloud certs, and professional licenses.',
  },
  skills: {
    title: 'Skills',
    description: 'Grouped languages, frameworks, and tools in your stack.',
  },
  social_links: {
    title: 'Social Links',
    description: 'External profiles, GitHub, LinkedIn, X, and personal links.',
  },
};

export const updateAccentColorSchema = z.object({
  accentColor: z
    .string()
    .trim()
    .regex(HEX_COLOR_REGEX, 'Accent color must be a 6-digit hex value like #2563eb.')
    .transform((value) => value.toLowerCase()),
});

export const sectionConfigItemSchema = z.object({
  key: z.enum(SECTION_KEYS),
  visible: z.boolean(),
});

export const updateSectionConfigSchema = z.object({
  order: z
    .array(sectionConfigItemSchema)
    .length(
      SECTION_KEYS.length,
      `Section configuration must include all ${SECTION_KEYS.length} portfolio sections.`,
    )
    .superRefine((items, ctx) => {
      const seenKeys = new Set<PortfolioSectionKey>();

      for (const item of items) {
        if (seenKeys.has(item.key)) {
          ctx.addIssue({
            code: 'custom',
            message: `Duplicate section key "${item.key}".`,
          });
        }
        seenKeys.add(item.key);
      }

      for (const requiredKey of SECTION_KEYS) {
        if (!seenKeys.has(requiredKey)) {
          ctx.addIssue({
            code: 'custom',
            message: `Missing required section "${requiredKey}".`,
          });
        }
      }
    }),
});

export type UpdateAccentColorInput = z.infer<typeof updateAccentColorSchema>;
export type UpdateSectionConfigInput = z.infer<typeof updateSectionConfigSchema>;

export interface AccentActionState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  accentColor?: string;
}

export interface SectionConfigActionState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  sectionConfig?: SectionConfig;
}

export function getDefaultSectionOrderCopy(): SectionConfigItem[] {
  return DEFAULT_SECTION_CONFIG.order.map((item) => ({ ...item }));
}
