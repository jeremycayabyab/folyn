import { describe, expect, it } from 'vitest';
import {
  formatDisplayUrl,
  getPrintableSections,
  getResumeHeaderLinks,
} from '@/lib/portfolio/resume';
import type { PortfolioViewModel } from '@/lib/portfolio/view-model';
import { getPublicResumePath } from '@/lib/tenancy/resolver';

function createSamplePortfolio(
  overrides?: Partial<PortfolioViewModel>,
): PortfolioViewModel {
  return {
    username: 'maya-chen',
    isPublished: true,
    themeKey: 'split',
    accentColor: '#3b82f6',
    sectionOrder: [
      { key: 'experiences', visible: true },
      { key: 'projects', visible: true },
      { key: 'educations', visible: true },
      { key: 'certifications', visible: false },
      { key: 'skills', visible: true },
      { key: 'social_links', visible: true },
    ],
    profile: {
      displayName: 'Maya Chen',
      headline: 'Staff Frontend Engineer',
      bio: 'Building fast developer tools.',
      location: 'San Francisco, CA',
      avatarUrl: null,
      resumeUrl: null,
      contactEmail: 'maya@example.com',
      availabilityStatus: 'open_to_work',
      availabilityNote: 'Remote',
    },
    projects: [
      {
        id: 'proj-1',
        title: 'PulseDB Studio',
        slug: 'pulsedb-studio',
        summary: 'Postgres profiler',
        description: 'Live flamegraphs',
        repoUrl: 'https://github.com/example/pulsedb',
        liveUrl: 'https://pulsedb.example.com',
        imageUrl: null,
        tags: ['TypeScript'],
        isFeatured: true,
      },
    ],
    experiences: [
      {
        id: 'exp-1',
        company: 'Vercel',
        role: 'Staff Frontend Engineer',
        location: 'SF',
        companyUrl: 'https://vercel.com',
        startDate: '2023-03-01',
        endDate: null,
        isCurrent: true,
        description: 'Design systems',
        highlights: ['Reduced bundle size by 28%'],
      },
    ],
    educations: [],
    certifications: [
      {
        id: 'cert-1',
        name: 'AWS SAA',
        issuer: 'AWS',
        issueDate: '2024-04-01',
        expirationDate: null,
        credentialId: 'AWS-1',
        credentialUrl: null,
      },
    ],
    skills: [{ id: 'sk-1', name: 'TypeScript', category: 'Frontend' }],
    socialLinks: [
      {
        id: 'soc-1',
        platform: 'github',
        label: 'GitHub',
        url: 'https://github.com/maya',
      },
      {
        id: 'soc-2',
        platform: 'email',
        label: 'Email',
        url: 'mailto:maya@example.com',
      },
    ],
    ...overrides,
  };
}

describe('printable resume helpers', () => {
  it('builds normalized public resume paths', () => {
    expect(getPublicResumePath('  Maya-Chen  ')).toBe('/u/maya-chen/resume');
  });

  it('formats URLs into concise readable strings for print', () => {
    expect(formatDisplayUrl('https://www.github.com/maya-chen/')).toBe(
      'github.com/maya-chen',
    );
    expect(formatDisplayUrl('https://folyn.vercel.app/')).toBe(
      'folyn.vercel.app',
    );
    expect(formatDisplayUrl('mailto:maya@example.com')).toBe(
      'maya@example.com',
    );
  });

  it('filters printable body sections to visible, non-empty, non-social sections in order', () => {
    const sections = getPrintableSections(createSamplePortfolio());
    expect(sections.map((s) => s.key)).toEqual([
      'experiences',
      'projects',
      'skills',
    ]);
  });

  it('deduplicates mailto header links matching contactEmail and respects visibility', () => {
    const visibleLinks = getResumeHeaderLinks(createSamplePortfolio());
    expect(visibleLinks.map((l) => l.id)).toEqual(['soc-1']);

    const hiddenLinks = getResumeHeaderLinks(
      createSamplePortfolio({
        sectionOrder: [{ key: 'social_links', visible: false }],
      }),
    );
    expect(hiddenLinks).toEqual([]);
  });
});
