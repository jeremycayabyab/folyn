import { z } from 'zod';
import { optionalHttpUrlSchema } from '@/lib/validation/common';

export function slugifyProjectTitle(raw: string): string {
  const slug = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
    .replace(/-+$/g, '');

  return slug || 'project';
}

export function parseProjectTags(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of raw.split(',')) {
    const cleaned = part.trim().slice(0, 30);
    if (!cleaned) continue;

    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    tags.push(cleaned);
    if (tags.length >= 15) break;
  }

  return tags;
}

export const projectFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Project title is required.')
    .max(120, 'Project title must be 120 characters or fewer.'),
  summary: z
    .string()
    .trim()
    .max(280, 'Summary must be 280 characters or fewer.')
    .default(''),
  description: z
    .string()
    .trim()
    .max(5000, 'Description must be 5000 characters or fewer.')
    .default(''),
  repoUrl: optionalHttpUrlSchema,
  liveUrl: optionalHttpUrlSchema,
  imageUrl: optionalHttpUrlSchema,
  tags: z
    .string()
    .default('')
    .transform((val) => parseProjectTags(val)),
  isFeatured: z.boolean().default(false),
});

export const projectIdSchema = z.string().uuid('Invalid project ID.');

export const reorderProjectSchema = z.object({
  projectId: projectIdSchema,
  direction: z.enum(['up', 'down']),
});

export type ProjectFormInput = z.infer<typeof projectFormSchema>;

export type ProjectFieldName =
  | 'title'
  | 'summary'
  | 'description'
  | 'repoUrl'
  | 'liveUrl'
  | 'imageUrl'
  | 'tags';

export interface ProjectActionState {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<ProjectFieldName, string>>;
}
