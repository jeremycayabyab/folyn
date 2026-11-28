import { z } from 'zod';
import { sanitizeUrl } from '@/lib/utils/url';
import { optionalHttpUrlSchema } from '@/lib/validation/common';

export const GITHUB_USERNAME_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export const githubUsernameSchema = z
  .string()
  .trim()
  .min(1, 'Enter a GitHub username.')
  .max(39, 'GitHub username must be 39 characters or fewer.')
  .refine((val) => !val.includes('--'), {
    message: 'GitHub username cannot contain consecutive hyphens.',
  })
  .refine((val) => GITHUB_USERNAME_REGEX.test(val), {
    message: 'Enter a valid GitHub username.',
  });

export interface GitHubPublicRepo {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  isFork: boolean;
  isArchived: boolean;
  updatedAt: string;
}

export const importGitHubProjectItemSchema = z.object({
  githubRepoId: z.number().int().positive(),
  title: z
    .string()
    .trim()
    .min(1, 'Repository title is required.')
    .max(120, 'Title must be 120 characters or fewer.'),
  summary: z
    .string()
    .trim()
    .max(280)
    .nullable()
    .optional()
    .transform((val) => val ?? ''),
  repoUrl: z
    .string()
    .trim()
    .refine(
      (val) => {
        const safe = sanitizeUrl(val);
        return safe !== null && safe.startsWith('https://github.com/');
      },
      { message: 'Repository URL must be a valid https://github.com/ link.' },
    )
    .transform((val) => sanitizeUrl(val) ?? val),
  liveUrl: z
    .union([z.null(), optionalHttpUrlSchema])
    .optional()
    .transform((val) => val ?? null),
  tags: z.array(z.string().trim().min(1).max(30)).max(15).default([]),
});

export const importGitHubReposSchema = z
  .array(importGitHubProjectItemSchema)
  .min(1, 'Select at least one repository to import.')
  .max(15, 'Import up to 15 repositories at a time.');

export type ImportGitHubProjectItem = z.infer<
  typeof importGitHubProjectItemSchema
>;

export interface FetchGitHubReposState {
  error?: string;
  username?: string;
  repos?: GitHubPublicRepo[];
  importedRepoIds?: number[];
}

export interface ImportGitHubReposState {
  error?: string;
  success?: string;
  importedCount?: number;
  skippedCount?: number;
  importedRepoIds?: number[];
}
