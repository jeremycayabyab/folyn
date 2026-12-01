import { cache } from 'react';
import type { User } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import type { TenantRow } from '@/db/schema';
import { sanitizeNextPath } from '@/lib/auth/redirect';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { resolveVerifiedSessionUser } from '@/lib/supabase/session-user';
import { findTenantByUserId } from '@/server/repositories/tenants.repo';

export interface OwnedTenantContext {
  user: User;
  tenant: TenantRow;
}

const getCachedSessionUser = cache(async (): Promise<User | null> => {
  const supabase = await createSupabaseServerClient();
  return resolveVerifiedSessionUser(supabase);
});

const getCachedTenantByUserId = cache(
  async (userId: string): Promise<TenantRow | null> =>
    findTenantByUserId(userId),
);

/**
 * Returns the authenticated Supabase user for the current server request, or `null`.
 */
export async function getSessionUser(): Promise<User | null> {
  return getCachedSessionUser();
}

/**
 * Requires a valid authenticated session on the server, redirecting to `/login` otherwise.
 */
export async function requireSessionUser(
  nextPath = '/dashboard',
): Promise<User> {
  const user = await getSessionUser();
  if (!user) {
    const safeNext = sanitizeNextPath(nextPath, '/dashboard');
    redirect(`/login?next=${encodeURIComponent(safeNext)}`);
  }

  return user;
}

/**
 * Primary multi-tenant security boundary for all dashboard reads and writes.
 * Derives `tenant.id` strictly from the authenticated server session (`session.user.id`).
 */
export async function requireOwnedTenant(options?: {
  nextPath?: string;
}): Promise<OwnedTenantContext> {
  const user = await requireSessionUser(options?.nextPath ?? '/dashboard');
  const tenant = await getCachedTenantByUserId(user.id);

  if (!tenant) {
    redirect('/onboarding');
  }

  if (tenant.userId !== user.id) {
    throw new Error('Tenant ownership mismatch.');
  }

  return { user, tenant };
}
