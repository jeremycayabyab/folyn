import { describe, expect, it, vi } from 'vitest';
import {
  fetchPublicGitHubRepos,
  mapGitHubRepoToProjectInput,
} from '@/lib/github/client';
import {
  githubUsernameSchema,
  importGitHubReposSchema,
} from '@/lib/validation/github';

describe('GitHub username & import validation', () => {
  it('validates GitHub usernames and rejects unsafe path characters', () => {
    expect(githubUsernameSchema.safeParse('jeremycayabyab').success).toBe(true);
    expect(githubUsernameSchema.safeParse('a').success).toBe(true);
    expect(githubUsernameSchema.safeParse('alice--bob').success).toBe(false);
    expect(githubUsernameSchema.safeParse('-alice').success).toBe(false);
    expect(githubUsernameSchema.safeParse('../admin').success).toBe(false);
    expect(githubUsernameSchema.safeParse('a'.repeat(40)).success).toBe(false);
  });

  it('maps GitHub repo data to sanitized project input with deduplicated tags', () => {
    const mapped = mapGitHubRepoToProjectInput({
      id: 12345,
      name: 'folyn',
      fullName: 'jeremycayabyab/folyn',
      description: '  Multi-tenant portfolio engine  ',
      htmlUrl: 'https://github.com/jeremycayabyab/folyn',
      homepage: 'javascript:alert(1)',
      language: 'TypeScript',
      topics: ['typescript', 'nextjs', 'drizzle'],
      stars: 42,
      isFork: false,
      isArchived: false,
      updatedAt: '2026-11-27T00:00:00Z',
    });

    expect(mapped).toEqual({
      githubRepoId: 12345,
      title: 'folyn',
      summary: 'Multi-tenant portfolio engine',
      repoUrl: 'https://github.com/jeremycayabyab/folyn',
      liveUrl: null,
      tags: ['TypeScript', 'nextjs', 'drizzle'],
    });

    // Ensure serialized mapped repos with `liveUrl: null` pass import schema validation.
    const roundTripped = importGitHubReposSchema.safeParse(
      JSON.parse(JSON.stringify([mapped])),
    );
    expect(roundTripped.success).toBe(true);
    if (roundTripped.success) {
      expect(roundTripped.data[0]?.liveUrl).toBeNull();
    }
  });

  it('rejects empty import batches and non-GitHub repository URLs', () => {
    expect(importGitHubReposSchema.safeParse([]).success).toBe(false);

    expect(
      importGitHubReposSchema.safeParse([
        {
          githubRepoId: 1,
          title: 'folyn',
          summary: '',
          repoUrl: 'https://evil.com/repo',
          liveUrl: '',
          tags: [],
        },
      ]).success,
    ).toBe(false);

    expect(
      importGitHubReposSchema.safeParse([
        {
          githubRepoId: 1,
          title: 'folyn',
          summary: 'Portfolio engine',
          repoUrl: 'https://github.com/jeremycayabyab/folyn',
          liveUrl: 'https://folyn.vercel.app',
          tags: ['TypeScript'],
        },
      ]).success,
    ).toBe(true);
  });
});

describe('fetchPublicGitHubRepos', () => {
  it('parses 200 responses and maps 404 / 403 rate-limit errors cleanly', async () => {
    const okFetch = vi.fn(async () =>
      new Response(
        JSON.stringify([
          {
            id: 99,
            name: 'folyn',
            full_name: 'jeremycayabyab/folyn',
            description: 'Portfolio engine',
            html_url: 'https://github.com/jeremycayabyab/folyn',
            homepage: 'https://folyn.vercel.app',
            language: 'TypeScript',
            topics: ['nextjs'],
            stargazers_count: 5,
            fork: false,
            archived: false,
            updated_at: '2026-11-27T00:00:00Z',
          },
        ]),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;

    const okResult = await fetchPublicGitHubRepos('jeremycayabyab', okFetch);
    expect(okResult.ok).toBe(true);
    if (okResult.ok) {
      expect(okResult.repos).toHaveLength(1);
      expect(okResult.repos[0]?.id).toBe(99);
    }

    const notFoundFetch = vi.fn(async () =>
      new Response(null, { status: 404 }),
    ) as unknown as typeof fetch;
    expect(await fetchPublicGitHubRepos('no-such-user', notFoundFetch)).toEqual(
      {
        ok: false,
        error: 'GitHub user "no-such-user" was not found.',
      },
    );

    const rateLimitFetch = vi.fn(async () =>
      new Response(null, { status: 403 }),
    ) as unknown as typeof fetch;
    const rateResult = await fetchPublicGitHubRepos('octocat', rateLimitFetch);
    expect(rateResult.ok).toBe(false);

    const timeoutFetch = vi.fn(async () => {
      const err = new Error('The operation timed out.');
      err.name = 'TimeoutError';
      throw err;
    }) as unknown as typeof fetch;
    expect(await fetchPublicGitHubRepos('octocat', timeoutFetch)).toEqual({
      ok: false,
      error: 'GitHub took too long to respond. Please try again in a moment.',
    });
  });
});
