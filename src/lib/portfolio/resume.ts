import type { PortfolioViewModel } from '@/lib/portfolio/view-model';

export type PrintableSectionKey = Exclude<
  PortfolioViewModel['sectionOrder'][number]['key'],
  'social_links'
>;

/**
 * Formats a safe URL into a compact, readable label for printed resumes
 * (e.g., `https://github.com/maya/` -> `github.com/maya`).
 */
export function formatDisplayUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.toLowerCase().startsWith('mailto:')) {
    return trimmed.slice('mailto:'.length);
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, '');
    const path = parsed.pathname.replace(/\/+$/, '');
    return path && path !== '/' ? `${host}${path}` : host;
  } catch {
    return trimmed;
  }
}

/**
 * Returns visible non-empty body sections in the owner's configured order.
 * Social links are rendered in the compact ATS header instead of a separate body block.
 */
export function getPrintableSections(
  portfolio: PortfolioViewModel,
): Array<{ key: PrintableSectionKey; visible: boolean }> {
  return portfolio.sectionOrder.filter(
    (item): item is { key: PrintableSectionKey; visible: boolean } => {
      if (!item.visible || item.key === 'social_links') return false;
      if (item.key === 'projects') return portfolio.projects.length > 0;
      if (item.key === 'experiences') return portfolio.experiences.length > 0;
      if (item.key === 'educations') return portfolio.educations.length > 0;
      if (item.key === 'certifications') {
        return portfolio.certifications.length > 0;
      }
      if (item.key === 'skills') return portfolio.skills.length > 0;
      return false;
    },
  );
}

/**
 * Returns social links for the resume header only when the social_links section is visible,
 * omitting duplicate mailto links if contactEmail is already shown.
 */
export function getResumeHeaderLinks(
  portfolio: PortfolioViewModel,
): PortfolioViewModel['socialLinks'] {
  const isSocialVisible = portfolio.sectionOrder.some(
    (item) => item.key === 'social_links' && item.visible,
  );
  if (!isSocialVisible) return [];

  const contactLower = portfolio.profile.contactEmail?.trim().toLowerCase();
  return portfolio.socialLinks.filter((link) => {
    if (contactLower && link.url.toLowerCase() === `mailto:${contactLower}`) {
      return false;
    }
    return true;
  });
}
