'use server';

import type { User } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/tenancy/auth';
import {
  claimSlugSchema,
  type ClaimSlugActionState,
} from '@/lib/validation/slug';
import {
  createTenant,
  findTenantByUserId,
  findTenantByUsername,
  parsePostgresUniqueViolation,
} from '@/server/repositories/tenants.repo';

function extractSafeHttpsUrl(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function extractFallbackDisplayName(user: User, username: string): string {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const candidate = metadata?.full_name ?? metadata?.name;
  if (typeof candidate === 'string' && candidate.trim()) {
    return candidate.trim().slice(0, 100);
  }
  return username;
}

export async function claimUsernameAction(
  _prevState: ClaimSlugActionState,
  formData: FormData,
): Promise<ClaimSlugActionState> {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login?next=/onboarding');
  }

  const existingOwnTenant = await findTenantByUserId(user.id);
  if (existingOwnTenant) {
    redirect('/dashboard');
  }

  const rawUsername = formData.get('username');
  const rawDisplayName = formData.get('displayName');

  const parsed = claimSlugSchema.safeParse({
    username: typeof rawUsername === 'string' ? rawUsername : '',
    displayName: typeof rawDisplayName === 'string' ? rawDisplayName : '',
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<ClaimSlugActionState['fieldErrors']> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === 'username' && !fieldErrors.username) {
        fieldErrors.username = issue.message;
      }
      if (field === 'displayName' && !fieldErrors.displayName) {
        fieldErrors.displayName = issue.message;
      }
    }

    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your input.',
      fieldErrors,
    };
  }

  const taken = await findTenantByUsername(parsed.data.username);
  if (taken) {
    return {
      error: 'That username is already taken. Try another handle.',
      fieldErrors: {
        username: 'This username is already taken.',
      },
    };
  }

  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const displayName =
    parsed.data.displayName ||
    extractFallbackDisplayName(user, parsed.data.username);
  const avatarUrl = extractSafeHttpsUrl(metadata?.avatar_url);
  const contactEmail = user.email?.trim() || null;

  let alreadyOwned = false;
  let duplicateUsername = false;

  try {
    await createTenant({
      userId: user.id,
      username: parsed.data.username,
      displayName,
      avatarUrl,
      contactEmail,
    });
  } catch (error) {
    const uniqueViolation = parsePostgresUniqueViolation(error);
    if (uniqueViolation.isUnique) {
      if (uniqueViolation.constraint?.includes('user_id')) {
        alreadyOwned = true;
      } else {
        duplicateUsername = true;
      }
    } else {
      throw error;
    }
  }

  if (alreadyOwned) {
    redirect('/dashboard');
  }

  if (duplicateUsername) {
    return {
      error: 'That username was just claimed. Please try another handle.',
      fieldErrors: {
        username: 'This username is already taken.',
      },
    };
  }

  revalidatePath('/dashboard');
  redirect('/dashboard');
}
