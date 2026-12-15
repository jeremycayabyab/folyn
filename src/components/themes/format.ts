import type { PortfolioViewModel } from '@/lib/portfolio/view-model';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatMonthYear(isoDate: string): string {
  const parts = isoDate.split('-');
  const year = parts[0];
  const monthNum = Number(parts[1]);
  const monthName =
    Number.isInteger(monthNum) && monthNum >= 1 && monthNum <= 12
      ? MONTHS[monthNum - 1]
      : undefined;

  if (year && monthName) {
    return `${monthName} ${year}`;
  }
  return isoDate;
}

/**
 * Formats an experience/education date range cleanly without trailing dashes
 * when `isCurrent` is false and `endDate` is omitted.
 */
export function formatDateRange(
  startDate: string,
  endDate: string | null,
  isCurrent: boolean,
  separator = '—',
): string {
  const start = formatMonthYear(startDate);
  if (isCurrent) {
    return `${start} ${separator} Present`;
  }
  if (endDate && endDate.trim().length > 0) {
    return `${start} ${separator} ${formatMonthYear(endDate)}`;
  }
  return start;
}

/**
 * Derives 1–2 uppercase alphanumeric initials safely from displayName or username,
 * avoiding empty badges or split emoji surrogate pairs.
 */
export function getInitials(displayName: string, username: string): string {
  const words = displayName
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ''))
    .filter(Boolean);

  if (words.length >= 2) {
    const first = words[0]?.[0] ?? '';
    const second = words[1]?.[0] ?? '';
    const pair = `${first}${second}`.toUpperCase();
    if (pair.length === 2) {
      return pair;
    }
  }

  if (words.length === 1 && words[0]) {
    const single = words[0].slice(0, 2).toUpperCase();
    if (single.length > 0) {
      return single;
    }
  }

  const cleanUsername = username.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return cleanUsername.slice(0, 2) || 'FL';
}

export function groupSkillsByCategory(
  skills: PortfolioViewModel['skills'],
): Array<[string, PortfolioViewModel['skills']]> {
  const grouped = new Map<string, PortfolioViewModel['skills']>();
  for (const skill of skills) {
    const bucket = grouped.get(skill.category) ?? [];
    bucket.push(skill);
    grouped.set(skill.category, bucket);
  }
  return Array.from(grouped.entries());
}

export function formatAvailabilityLabel(
  status: Exclude<PortfolioViewModel['profile']['availabilityStatus'], null>,
): string {
  if (status === 'open_to_work') return 'Open to work';
  if (status === 'freelance') return 'Available for freelance';
  return 'Open to collaborating';
}

export function getVisibleSections(portfolio: PortfolioViewModel) {
  return portfolio.sectionOrder.filter((item) => {
    if (!item.visible) return false;
    if (item.key === 'projects') return portfolio.projects.length > 0;
    if (item.key === 'experiences') return portfolio.experiences.length > 0;
    if (item.key === 'educations') return portfolio.educations.length > 0;
    if (item.key === 'certifications') return portfolio.certifications.length > 0;
    if (item.key === 'skills') return portfolio.skills.length > 0;
    if (item.key === 'social_links') return portfolio.socialLinks.length > 0;
    return false;
  });
}

export function hasPrintableResumeContent(
  portfolio: PortfolioViewModel,
): boolean {
  if (portfolio.profile.bio.trim().length > 0) {
    return true;
  }

  return getVisibleSections(portfolio).some(
    (section) => section.key !== 'social_links',
  );
}

/**
 * Returns the printable resume path for a portfolio, routing unpublished
 * draft previews to `/dashboard/preview/resume` so preview links never 404.
 */
export function getPrintableResumeHref(portfolio: PortfolioViewModel): string {
  return portfolio.isPublished
    ? `/u/${portfolio.username}/resume`
    : '/dashboard/preview/resume';
}

/**
 * Formats a social link URL into a clean, readable subtitle (e.g.
 * `github.com/alexrivera` or `you@example.com`) instead of repeating
 * raw platform keys like `GITHUB` or `CUSTOM`.
 */
export function formatSocialLinkSubtitle(url: string): string {
  const trimmed = url.trim();
  if (trimmed.toLowerCase().startsWith('mailto:')) {
    return trimmed.slice('mailto:'.length).trim();
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, '');
    const path = parsed.pathname.replace(/\/+$/, '');
    return path ? `${host}${path}` : host;
  } catch {
    return trimmed.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }
}
