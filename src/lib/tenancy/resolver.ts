import { normalizeUsernameSlug } from '@/lib/tenancy/reserved-slugs';
import { usernameSlugSchema } from '@/lib/validation/slug';

export type TenantResolutionSource = 'path' | 'subdomain';

export interface ResolvedTenantIdentifier {
  username: string;
  source: TenantResolutionSource;
}

/**
 * Isolates path-based `/u/[username]` resolution behind a pluggable contract
 * so future subdomain routing (`username.domain.com`) requires no changes to
 * repositories, ViewModels, or themes.
 */
export function resolveTenantFromPathParam(
  rawUsername: string,
): ResolvedTenantIdentifier | null {
  const parsed = usernameSlugSchema.safeParse(rawUsername);
  if (!parsed.success) {
    return null;
  }

  return {
    username: parsed.data,
    source: 'path',
  };
}

export function getPublicPortfolioPath(username: string): string {
  return `/u/${normalizeUsernameSlug(username)}`;
}

export function getPublicResumePath(username: string): string {
  return `/u/${normalizeUsernameSlug(username)}/resume`;
}
