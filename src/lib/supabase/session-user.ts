import type { User } from '@supabase/supabase-js';

interface VerifiedJwtClaims {
  sub?: unknown;
  email?: unknown;
  phone?: unknown;
  role?: unknown;
  aud?: unknown;
  is_anonymous?: unknown;
  user_metadata?: unknown;
  app_metadata?: unknown;
}

interface SupabaseAuthClientLike {
  getClaims?: () => Promise<{
    data: { claims: VerifiedJwtClaims } | null;
    error: unknown;
  }>;
  getUser: () => Promise<{
    data: { user: User | null };
    error?: unknown;
  }>;
}

export interface SupabaseClientWithAuth {
  auth: SupabaseAuthClientLike;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function buildUserFromVerifiedClaims(claims: VerifiedJwtClaims): User | null {
  if (typeof claims.sub !== 'string' || claims.sub.length === 0) {
    return null;
  }

  const aud =
    typeof claims.aud === 'string'
      ? claims.aud
      : Array.isArray(claims.aud) && typeof claims.aud[0] === 'string'
        ? claims.aud[0]
        : 'authenticated';

  return {
    id: claims.sub,
    aud,
    role: typeof claims.role === 'string' ? claims.role : undefined,
    email: typeof claims.email === 'string' ? claims.email : undefined,
    phone: typeof claims.phone === 'string' ? claims.phone : undefined,
    is_anonymous:
      typeof claims.is_anonymous === 'boolean'
        ? claims.is_anonymous
        : undefined,
    app_metadata: isRecord(claims.app_metadata) ? claims.app_metadata : {},
    user_metadata: isRecord(claims.user_metadata) ? claims.user_metadata : {},
    created_at: '',
  };
}

/**
 * Verifies the active Supabase session using local asymmetric JWT verification
 * (`auth.getClaims()`) when available, avoiding an extra HTTPS round-trip to
 * Supabase Auth on every request while still auto-refreshing expired tokens.
 *
 * Falls back to `auth.getUser()` automatically inside `@supabase/auth-js` for
 * symmetric JWT projects, or directly when `getClaims` is unavailable.
 */
export async function resolveVerifiedSessionUser(
  supabase: SupabaseClientWithAuth,
): Promise<User | null> {
  if (typeof supabase.auth.getClaims === 'function') {
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims) {
      return null;
    }

    return buildUserFromVerifiedClaims(data.claims);
  }

  const { data, error } = await supabase.auth.getUser();
  if (error) {
    return null;
  }

  return data.user ?? null;
}
