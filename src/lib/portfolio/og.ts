import type { TenantRow } from '@/db/schema';
import { resolveThemeKey } from '@/lib/portfolio/themes';
import { DEFAULT_ACCENT_COLOR } from '@/lib/portfolio/view-model';

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export interface OgCardData {
  username: string;
  displayName: string;
  headline: string;
  location: string | null;
  accentColor: string;
  initials: string;
  themeLabel: string;
}

export function truncateText(value: string, maxLength: number): string {
  const collapsed = value.trim().replace(/\s+/g, ' ');
  if (collapsed.length <= maxLength) {
    return collapsed;
  }
  if (maxLength <= 1) {
    return collapsed.slice(0, maxLength);
  }
  return `${collapsed.slice(0, maxLength - 1).trimEnd()}…`;
}

export function deriveInitials(displayName: string, username: string): string {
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

export function buildOgCardData(
  tenant: Pick<
    TenantRow,
    | 'username'
    | 'displayName'
    | 'headline'
    | 'location'
    | 'accentColor'
    | 'themeKey'
  >,
): OgCardData {
  const displayName = truncateText(
    tenant.displayName.trim() || `@${tenant.username}`,
    60,
  );
  const headline = truncateText(
    tenant.headline.trim() || 'Developer & Builder Portfolio',
    120,
  );
  const trimmedLocation = tenant.location.trim();
  const location = trimmedLocation ? truncateText(trimmedLocation, 48) : null;
  const accentColor = HEX_COLOR_REGEX.test(tenant.accentColor.trim())
    ? tenant.accentColor.trim().toLowerCase()
    : DEFAULT_ACCENT_COLOR;
  const themeLabel =
    resolveThemeKey(tenant.themeKey) === 'bento' ? 'Bento' : 'Minimal';

  return {
    username: tenant.username,
    displayName,
    headline,
    location,
    accentColor,
    initials: deriveInitials(tenant.displayName, tenant.username),
    themeLabel,
  };
}
