import { z } from 'zod';
import { sanitizeUrl } from '@/lib/utils/url';
import {
  githubUsernameSchema,
  type GitHubPublicRepo,
  type ImportGitHubProjectItem,
} from '@/lib/validation/github';

const rawGitHubRepoSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  full_name: z.string().min(1),
  description: z.string().nullable().optional(),
  html_url: z.string().url(),
  homepage: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  topics: z.array(z.string()).nullable().optional(),
  stargazers_count: z.number().int().nonnegative().optional(),
  fork: z.boolean().optional(),
  archived: z.boolean().optional(),
  updated_at: z.string(),
});

const rawGitHubReposResponseSchema = z.array(rawGitHubRepoSchema);

export function mapGitHubRepoToProjectInput(
  repo: GitHubPublicRepo,
): ImportGitHubProjectItem {
  const seenTags = new Set<string>();
  const tags: string[] = [];

  for (const rawTag of [repo.language ?? '', ...repo.topics]) {
    const cleaned = rawTag.trim().slice(0, 30);
    if (!cleaned) continue;

    const key = cleaned.toLowerCase();
    if (seenTags.has(key)) continue;

    seenTags.add(key);
    tags.push(cleaned);
    if (tags.length >= 15) break;
  }

  return {
    githubRepoId: repo.id,
    title: repo.name.trim().slice(0, 120),
    summary: (repo.description ?? '').trim().slice(0, 280),
    repoUrl: sanitizeUrl(repo.htmlUrl) ?? repo.htmlUrl,
    liveUrl: repo.homepage ? sanitizeUrl(repo.homepage) : null,
    tags,
  };
}

export type FetchGitHubReposResult =
  | { ok: true; username: string; repos: GitHubPublicRepo[] }
  | { ok: false; error: string };

/**
 * Fetches public repositories for a GitHub user via the unauthenticated REST API ($0).
 */
export async function fetchPublicGitHubRepos(
  rawUsername: string,
  fetchImpl: typeof fetch = fetch,
): Promise<FetchGitHubReposResult> {
  const parsedUsername = githubUsernameSchema.safeParse(rawUsername);
  if (!parsedUsername.success) {
    return {
      ok: false,
      error:
        parsedUsername.error.issues[0]?.message ?? 'Invalid GitHub username.',
    };
  }

  const username = parsedUsername.data;
  const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&per_page=30`;

  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Folyn-Portfolio-Engine',
      },
      cache: 'no-store',
      signal:
        typeof AbortSignal !== 'undefined' &&
        typeof AbortSignal.timeout === 'function'
          ? AbortSignal.timeout(8000)
          : undefined,
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');
    return {
      ok: false,
      error: isTimeout
        ? 'GitHub took too long to respond. Please try again in a moment.'
        : 'Could not reach GitHub. Please check your connection and retry.',
    };
  }

  if (response.status === 404) {
    return { ok: false, error: `GitHub user "${username}" was not found.` };
  }

  if (response.status === 403 || response.status === 429) {
    return {
      ok: false,
      error:
        'GitHub public API rate limit reached. Please wait a few minutes and try again.',
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      error: 'Could not load repositories from GitHub right now.',
    };
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    return { ok: false, error: 'Received an invalid response from GitHub.' };
  }

  const parsedPayload = rawGitHubReposResponseSchema.safeParse(json);
  if (!parsedPayload.success) {
    return {
      ok: false,
      error: 'Unexpected repository data returned by GitHub.',
    };
  }

  const repos: GitHubPublicRepo[] = parsedPayload.data.map((raw) => ({
    id: raw.id,
    name: raw.name,
    fullName: raw.full_name,
    description: raw.description ?? null,
    htmlUrl: raw.html_url,
    homepage: raw.homepage?.trim() || null,
    language: raw.language?.trim() || null,
    topics: raw.topics ?? [],
    stars: raw.stargazers_count ?? 0,
    isFork: raw.fork ?? false,
    isArchived: raw.archived ?? false,
    updatedAt: raw.updated_at,
  }));

  return { ok: true, username, repos };
}
