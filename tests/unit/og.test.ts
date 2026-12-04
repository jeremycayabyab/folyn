import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSiteUrl } from '@/lib/env';
import {
  buildOgCardData,
  deriveInitials,
  truncateText,
} from '@/lib/portfolio/og';
import { getPublishedOgSummaryByUsername } from '@/lib/portfolio/queries';
import OpenGraphImage from '@/app/u/[username]/opengraph-image';

vi.mock('@/lib/portfolio/queries', () => ({
  getPublishedOgSummaryByUsername: vi.fn(),
}));

const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;
const originalVercelUrl = process.env.VERCEL_URL;

afterEach(() => {
  vi.clearAllMocks();
  if (originalAppUrl === undefined) {
    delete process.env.NEXT_PUBLIC_APP_URL;
  } else {
    process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
  }
  if (originalVercelUrl === undefined) {
    delete process.env.VERCEL_URL;
  } else {
    process.env.VERCEL_URL = originalVercelUrl;
  }
});

describe('getSiteUrl', () => {
  it('prefers explicit NEXT_PUBLIC_APP_URL when valid', () => {
    process.env.NEXT_PUBLIC_APP_URL = 'https://folyn.vercel.app';
    process.env.VERCEL_URL = 'preview-123.vercel.app';

    expect(getSiteUrl().toString()).toBe('https://folyn.vercel.app/');
  });

  it('falls back to VERCEL_URL with https scheme', () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    process.env.VERCEL_URL = 'folyn-git-main.vercel.app';

    expect(getSiteUrl().toString()).toBe('https://folyn-git-main.vercel.app/');
  });

  it('falls back to localhost on missing or invalid URL', () => {
    process.env.NEXT_PUBLIC_APP_URL = 'not a valid url';
    delete process.env.VERCEL_URL;

    expect(getSiteUrl().toString()).toBe('http://localhost:3000/');
  });
});

describe('OG text helpers & buildOgCardData', () => {
  it('truncates long values and preserves short whitespace-normalized values', () => {
    expect(truncateText('  Hello   world  ', 20)).toBe('Hello world');
    expect(truncateText('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 10)).toBe('ABCDEFGHI…');
  });

  it('derives two-letter initials from displayName or username fallback', () => {
    expect(deriveInitials('Jeremy Cayabyab', 'jeremy')).toBe('JC');
    expect(deriveInitials('Slimshady', 'slimshady')).toBe('SL');
    expect(deriveInitials('   ', 'devbuilder')).toBe('DE');
  });

  it('builds safe defaults and validates accentColor + themeLabel', () => {
    const fallbackCard = buildOgCardData({
      username: 'alice',
      displayName: '   ',
      headline: '',
      location: '   ',
      accentColor: 'javascript:alert(1)',
      themeKey: 'bento',
    });

    expect(fallbackCard).toEqual({
      username: 'alice',
      displayName: '@alice',
      headline: 'Developer & Builder Portfolio',
      location: null,
      accentColor: '#2563eb',
      initials: 'AL',
      themeLabel: 'Bento',
    });

    const customCard = buildOgCardData({
      username: 'jeremy',
      displayName: 'Jeremy Cayabyab',
      headline: 'Full-Stack Engineer building developer tools',
      location: 'Manila, PH',
      accentColor: '#7C3AED',
      themeKey: 'minimal',
    });

    expect(customCard).toEqual({
      username: 'jeremy',
      displayName: 'Jeremy Cayabyab',
      headline: 'Full-Stack Engineer building developer tools',
      location: 'Manila, PH',
      accentColor: '#7c3aed',
      initials: 'JC',
      themeLabel: 'Minimal',
    });

    const terminalCard = buildOgCardData({
      username: 'jeremy',
      displayName: 'Jeremy Cayabyab',
      headline: 'Systems & CLI Builder',
      location: '',
      accentColor: '#10b981',
      themeKey: 'terminal',
    });

    expect(terminalCard.themeLabel).toBe('Terminal');

    const splitCard = buildOgCardData({
      username: 'jeremy',
      displayName: 'Jeremy Cayabyab',
      headline: 'Staff Frontend Engineer',
      location: 'San Francisco, CA',
      accentColor: '#3b82f6',
      themeKey: 'split',
    });

    expect(splitCard.themeLabel).toBe('Split');
  });
});

describe('u/[username]/opengraph-image', () => {
  it('returns 404 when portfolio is unpublished or unknown', async () => {
    vi.mocked(getPublishedOgSummaryByUsername).mockResolvedValueOnce(null);

    const response = await OpenGraphImage({
      params: Promise.resolve({ username: 'missing-user' }),
    });

    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('returns a PNG image response for a published portfolio', async () => {
    vi.mocked(getPublishedOgSummaryByUsername).mockResolvedValueOnce({
      username: 'slimshady',
      displayName: 'Jeremy Cayabyab',
      headline: 'Full-Stack TypeScript & Next.js Developer',
      location: 'Manila, PH',
      accentColor: '#2563eb',
      initials: 'JC',
      themeLabel: 'Bento',
    });

    const response = await OpenGraphImage({
      params: Promise.resolve({ username: 'slimshady' }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/^image\/png/);
    expect(response.headers.get('cache-control')).toContain('s-maxage=300');
  });
});
