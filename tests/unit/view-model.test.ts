import { describe, expect, it } from 'vitest';
import { DEFAULT_SECTION_CONFIG, type TenantRow } from '@/db/schema';
import { resolveThemeKey, THEME_DEFINITIONS } from '@/lib/portfolio/themes';
import {
  buildPortfolioViewModel,
  DEFAULT_ACCENT_COLOR,
  normalizeSectionOrder,
  sanitizeAccentColor,
} from '@/lib/portfolio/view-model';
import { updateThemeSchema } from '@/lib/validation/profile';

const BASE_TENANT: TenantRow = {
  id: 'tenant-1',
  userId: 'user-1',
  username: 'alice-dev',
  displayName: '',
  headline: 'Full-Stack Engineer',
  bio: 'Building clean web apps.',
  location: 'Remote',
  avatarUrl: 'javascript:alert(1)',
  resumeUrl: 'https://example.com/resume.pdf',
  contactEmail: 'alice@example.com',
  themeKey: 'minimal',
  accentColor: '#2563EB',
  sectionConfig: DEFAULT_SECTION_CONFIG,
  isPublished: false,
  publishedAt: null,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
};

describe('PortfolioViewModel mapper & helpers', () => {
  it('falls back displayName to username and strips unsafe URLs across entities', () => {
    const vm = buildPortfolioViewModel({
      tenant: BASE_TENANT,
      projects: [
        {
          id: 'proj-1',
          tenantId: 'tenant-1',
          title: 'Folyn',
          slug: 'folyn',
          summary: 'Portfolio engine',
          description: '',
          repoUrl: 'https://github.com/alice/folyn',
          liveUrl: 'data:text/html,<script>',
          imageUrl: 'javascript:void(0)',
          tags: ['Next.js', 'Drizzle'],
          isFeatured: true,
          sortOrder: 0,
          githubRepoId: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      experiences: [],
      skills: [],
      socialLinks: [
        {
          id: 'link-1',
          tenantId: 'tenant-1',
          platform: 'email',
          label: 'Email me',
          url: 'mailto:alice@example.com',
          sortOrder: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'link-2',
          tenantId: 'tenant-1',
          platform: 'custom',
          label: 'XSS link',
          url: 'javascript:alert(1)',
          sortOrder: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
    });

    expect(vm.profile.displayName).toBe('alice-dev');
    expect(vm.profile.avatarUrl).toBeNull();
    expect(vm.profile.resumeUrl).toBe('https://example.com/resume.pdf');
    expect(vm.accentColor).toBe('#2563eb');
    expect(vm.projects[0]?.repoUrl).toBe('https://github.com/alice/folyn');
    expect(vm.projects[0]?.liveUrl).toBeNull();
    expect(vm.projects[0]?.imageUrl).toBeNull();
    expect(vm.socialLinks).toEqual([
      {
        id: 'link-1',
        platform: 'email',
        label: 'Email me',
        url: 'mailto:alice@example.com',
      },
    ]);
  });

  it('normalizes section order and repairs partial/duplicate configs', () => {
    const normalized = normalizeSectionOrder({
      order: [
        { key: 'skills', visible: false },
        { key: 'skills', visible: true },
        { key: 'projects', visible: true },
      ],
    });

    expect(normalized).toEqual([
      { key: 'skills', visible: false },
      { key: 'projects', visible: true },
      { key: 'experiences', visible: true },
      { key: 'social_links', visible: true },
    ]);
  });

  it('sanitizes accent colors, theme keys, and theme switcher schema', () => {
    expect(sanitizeAccentColor(' #10B981 ')).toBe('#10b981');
    expect(sanitizeAccentColor('red; background: url(evil)')).toBe(
      DEFAULT_ACCENT_COLOR,
    );
    expect(sanitizeAccentColor(undefined)).toBe(DEFAULT_ACCENT_COLOR);

    expect(resolveThemeKey('bento')).toBe('bento');
    expect(resolveThemeKey('unknown')).toBe('minimal');

    expect(THEME_DEFINITIONS.every((theme) => theme.available)).toBe(true);
    expect(updateThemeSchema.safeParse({ themeKey: 'minimal' }).success).toBe(
      true,
    );
    expect(updateThemeSchema.safeParse({ themeKey: 'bento' }).success).toBe(
      true,
    );
    expect(updateThemeSchema.safeParse({ themeKey: 'neon' }).success).toBe(
      false,
    );
  });
});
