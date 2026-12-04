import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SECTION_CONFIG, type TenantRow } from '@/db/schema';
import {
  getThemeName,
  resolveThemeKey,
  THEME_DEFINITIONS,
} from '@/lib/portfolio/themes';
import {
  buildPortfolioViewModel,
  DEFAULT_ACCENT_COLOR,
  normalizeSectionOrder,
  sanitizeAccentColor,
} from '@/lib/portfolio/view-model';
import { updateThemeSchema } from '@/lib/validation/profile';

function collectThemeFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectThemeFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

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
  availabilityStatus: 'open_to_work',
  availabilityNote: '  Remote · Full-stack  ',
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
      experiences: [
        {
          id: 'exp-1',
          tenantId: 'tenant-1',
          company: 'Acme',
          role: 'Engineer',
          location: 'Remote',
          companyUrl: 'https://acme.example.com',
          startDate: '2024-01-01',
          endDate: null,
          isCurrent: true,
          description: '',
          highlights: ['  Shipped v2  ', '', 'Reduced latency 40%'],
          sortOrder: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      educations: [
        {
          id: 'edu-1',
          tenantId: 'tenant-1',
          institution: 'State University',
          degree: 'B.S. CS',
          fieldOfStudy: 'Software',
          location: 'Remote',
          institutionUrl: 'javascript:alert(1)',
          startDate: '2020-09-01',
          endDate: '2024-06-01',
          isCurrent: false,
          gpaOrHonors: '3.9 GPA',
          description: '',
          sortOrder: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      certifications: [
        {
          id: 'cert-1',
          tenantId: 'tenant-1',
          name: 'AWS SAA',
          issuer: 'AWS',
          issueDate: '2025-01-01',
          expirationDate: null,
          credentialId: 'AWS-1',
          credentialUrl: 'https://credly.com/badges/1',
          sortOrder: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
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
    expect(vm.profile.availabilityStatus).toBe('open_to_work');
    expect(vm.profile.availabilityNote).toBe('Remote · Full-stack');
    expect(vm.accentColor).toBe('#2563eb');
    expect(vm.projects[0]?.repoUrl).toBe('https://github.com/alice/folyn');
    expect(vm.projects[0]?.liveUrl).toBeNull();
    expect(vm.projects[0]?.imageUrl).toBeNull();
    expect(vm.experiences[0]?.highlights).toEqual([
      'Shipped v2',
      'Reduced latency 40%',
    ]);
    expect(vm.educations[0]?.institutionUrl).toBeNull();
    expect(vm.certifications[0]?.credentialUrl).toBe(
      'https://credly.com/badges/1',
    );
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
      { key: 'educations', visible: true },
      { key: 'certifications', visible: true },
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
    expect(resolveThemeKey('terminal')).toBe('terminal');
    expect(resolveThemeKey('split')).toBe('split');
    expect(resolveThemeKey('unknown')).toBe('minimal');

    expect(getThemeName('minimal')).toBe('Minimal');
    expect(getThemeName('bento')).toBe('Bento');
    expect(getThemeName('terminal')).toBe('Terminal');
    expect(getThemeName('split')).toBe('Split');

    expect(THEME_DEFINITIONS.map((theme) => theme.key)).toEqual([
      'minimal',
      'bento',
      'terminal',
      'split',
    ]);
    expect(THEME_DEFINITIONS.every((theme) => theme.available)).toBe(true);
    expect(updateThemeSchema.safeParse({ themeKey: 'minimal' }).success).toBe(
      true,
    );
    expect(updateThemeSchema.safeParse({ themeKey: 'bento' }).success).toBe(
      true,
    );
    expect(updateThemeSchema.safeParse({ themeKey: 'terminal' }).success).toBe(
      true,
    );
    expect(updateThemeSchema.safeParse({ themeKey: 'split' }).success).toBe(
      true,
    );
    expect(updateThemeSchema.safeParse({ themeKey: 'neon' }).success).toBe(
      false,
    );
  });

  it('keeps src/components/themes strictly decoupled from DB, Supabase, and server layers', () => {
    const themesDir = path.resolve(__dirname, '../../src/components/themes');
    const files = collectThemeFiles(themesDir);
    const forbiddenPrefixes = [
      '@/db',
      '@/lib/supabase',
      '@/server',
      '@/components/theme/',
    ];

    expect(files.length).toBeGreaterThan(0);

    for (const filePath of files) {
      const content = readFileSync(filePath, 'utf8');
      for (const prefix of forbiddenPrefixes) {
        expect(
          content.includes(prefix),
          `${path.basename(filePath)} must not import "${prefix}"`,
        ).toBe(false);
      }
    }
  });
});
