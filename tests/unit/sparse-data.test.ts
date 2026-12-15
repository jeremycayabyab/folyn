import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PrintableResume } from '@/components/portfolio/PrintableResume';
import { ThemeRenderer } from '@/components/themes/ThemeRenderer';
import {
  formatDateRange,
  formatSocialLinkSubtitle,
  getInitials,
} from '@/components/themes/format';
import { THEME_KEYS } from '@/lib/portfolio/themes';
import type { PortfolioViewModel } from '@/lib/portfolio/view-model';

function createEmptyPortfolio(
  themeKey: PortfolioViewModel['themeKey'],
): PortfolioViewModel {
  return {
    username: 'new-builder',
    isPublished: true,
    themeKey,
    accentColor: '#2563eb',
    sectionOrder: [
      { key: 'projects', visible: true },
      { key: 'experiences', visible: true },
      { key: 'educations', visible: true },
      { key: 'certifications', visible: true },
      { key: 'skills', visible: true },
      { key: 'social_links', visible: true },
    ],
    profile: {
      displayName: 'new-builder',
      headline: '',
      bio: '',
      location: '',
      avatarUrl: null,
      resumeUrl: null,
      contactEmail: null,
      availabilityStatus: null,
      availabilityNote: '',
    },
    projects: [],
    experiences: [],
    educations: [],
    certifications: [],
    skills: [],
    socialLinks: [],
  };
}

function createSparseSingleItemPortfolio(
  themeKey: PortfolioViewModel['themeKey'],
): PortfolioViewModel {
  return {
    ...createEmptyPortfolio(themeKey),
    profile: {
      displayName: 'Maya Chen',
      headline: '',
      bio: '',
      location: '',
      avatarUrl: null,
      resumeUrl: null,
      contactEmail: null,
      availabilityStatus: null,
      availabilityNote: '',
    },
    projects: [
      {
        id: 'p1',
        title: 'Solo Project',
        slug: 'solo-project',
        summary: '',
        description: '',
        repoUrl: null,
        liveUrl: null,
        imageUrl: null,
        tags: [],
        isFeatured: false,
      },
    ],
    experiences: [
      {
        id: 'e1',
        company: 'Acme Corp',
        role: 'Engineer',
        location: '',
        companyUrl: null,
        startDate: '2023-03-01',
        endDate: null,
        isCurrent: false,
        description: '',
        highlights: [],
      },
    ],
    educations: [
      {
        id: 'ed1',
        institution: 'State University',
        degree: 'B.S.',
        fieldOfStudy: '',
        location: '',
        institutionUrl: null,
        startDate: '2019-09-01',
        endDate: null,
        isCurrent: false,
        gpaOrHonors: '',
        description: '',
      },
    ],
    certifications: [
      {
        id: 'c1',
        name: 'Cloud Cert',
        issuer: 'Provider',
        issueDate: '2024-01-01',
        expirationDate: null,
        credentialId: '',
        credentialUrl: null,
      },
    ],
    skills: [{ id: 's1', name: 'TypeScript', category: 'General' }],
    socialLinks: [
      {
        id: 'l1',
        platform: 'github',
        label: 'GitHub',
        url: 'https://github.com/example',
      },
    ],
  };
}

describe('sparse-data formatting and resilient rendering', () => {
  it('formats date ranges cleanly without trailing dashes when endDate is omitted', () => {
    expect(formatDateRange('2023-03-01', null, true)).toBe(
      'Mar 2023 — Present',
    );
    expect(formatDateRange('2020-06-01', '2023-02-01', false)).toBe(
      'Jun 2020 — Feb 2023',
    );
    expect(formatDateRange('2023-03-01', null, false)).toBe('Mar 2023');
    expect(formatDateRange('2023-03-01', '', false, '–')).toBe('Mar 2023');
  });

  it('derives safe initials for multi-word, single-word, and symbol-only names', () => {
    expect(getInitials('Maya Chen', 'maya-chen')).toBe('MC');
    expect(getInitials('Slim', 'slimshady')).toBe('SL');
    expect(getInitials('🚀', 'new-builder')).toBe('NE');
    expect(getInitials('', '---')).toBe('FL');
  });

  it('formats social link subtitles cleanly from URLs and mailto links', () => {
    expect(formatSocialLinkSubtitle('https://www.github.com/alexrivera/')).toBe(
      'github.com/alexrivera',
    );
    expect(
      formatSocialLinkSubtitle('https://linkedin.com/in/alex-rivera'),
    ).toBe('linkedin.com/in/alex-rivera');
    expect(formatSocialLinkSubtitle('mailto:alex@example.com')).toBe(
      'alex@example.com',
    );
    expect(formatSocialLinkSubtitle('https://alexrivera.dev/')).toBe(
      'alexrivera.dev',
    );
  });

  it('renders all themes cleanly when a brand-new user has zero sections and blank profile fields', () => {
    for (const themeKey of THEME_KEYS) {
      const html = renderToStaticMarkup(
        createElement(ThemeRenderer, {
          portfolio: createEmptyPortfolio(themeKey),
        }),
      );

      expect(html).toContain('new-builder');
      expect(html).toContain('No portfolio sections have been added yet.');
      if (themeKey === 'bento') {
        expect(html).not.toContain('At a Glance');
      }
    }

    const resumeHtml = renderToStaticMarkup(
      createElement(PrintableResume, {
        portfolio: createEmptyPortfolio('minimal'),
      }),
    );
    expect(resumeHtml).toContain('new-builder');
    expect(resumeHtml).toContain('populate your printable resume');
  });

  it('renders sparse single-item portfolios across all themes and printable resume without trailing dashes', () => {
    for (const themeKey of THEME_KEYS) {
      const html = renderToStaticMarkup(
        createElement(ThemeRenderer, {
          portfolio: createSparseSingleItemPortfolio(themeKey),
        }),
      );

      expect(html).toContain('MC');
      expect(html).toContain('Solo Project');
      expect(html).not.toContain('/u/new-builder/resume');
      expect(html).toContain('Mar 2023');
      expect(html).toContain('Sep 2019');
      expect(html).not.toContain('Mar 2023 —');
      expect(html).not.toContain('Sep 2019 —');
    }

    const draftSplitHtml = renderToStaticMarkup(
      createElement(ThemeRenderer, {
        portfolio: {
          ...createSparseSingleItemPortfolio('split'),
          isPublished: false,
        },
      }),
    );
    expect(draftSplitHtml).not.toContain('/dashboard/preview/resume');
    expect(draftSplitHtml).not.toContain('/u/new-builder/resume');

    const resumeHtml = renderToStaticMarkup(
      createElement(PrintableResume, {
        portfolio: createSparseSingleItemPortfolio('split'),
      }),
    );
    expect(resumeHtml).toContain('Solo Project');
    expect(resumeHtml).toContain('Mar 2023');
    expect(resumeHtml).toContain('Sep 2019');
    expect(resumeHtml).not.toContain('Mar 2023 –');
    expect(resumeHtml).not.toContain('Sep 2019 –');
  });
});
