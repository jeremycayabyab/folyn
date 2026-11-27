/**
 * Validated username slug pattern:
 * 3-30 characters, lowercase alphanumeric with single internal hyphens.
 */
export const USERNAME_SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/;

/**
 * Central blocklist of reserved system/platform routes that cannot be claimed
 * as `/u/[username]` handles.
 */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  'admin',
  'api',
  'app',
  'assets',
  'auth',
  'dashboard',
  'docs',
  'favicon.ico',
  'health',
  'help',
  'login',
  'logout',
  'onboarding',
  'preview',
  'privacy',
  'public',
  'robots.txt',
  'settings',
  'signup',
  'sitemap.xml',
  'static',
  'support',
  'terms',
  'u',
  'www',
]);

export function normalizeUsernameSlug(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isReservedSlug(raw: string): boolean {
  return RESERVED_SLUGS.has(normalizeUsernameSlug(raw));
}
