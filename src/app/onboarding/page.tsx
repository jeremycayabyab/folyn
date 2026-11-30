import type { User } from '@supabase/supabase-js';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ClaimSlugForm } from '@/components/onboarding/ClaimSlugForm';
import { ColorModeToggle } from '@/components/theme/ColorModeToggle';
import { Badge } from '@/components/ui/badge';
import { FolynLogo } from '@/components/ui/FolynLogo';
import { SubmitButton } from '@/components/ui/submit-button';
import { requireSessionUser } from '@/lib/tenancy/auth';
import { usernameSlugSchema } from '@/lib/validation/slug';
import { signOutAction } from '@/server/actions/auth.actions';
import { findTenantByUserId } from '@/server/repositories/tenants.repo';

export const dynamic = 'force-dynamic';

function buildSuggestedSlug(user: User): string {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const rawCandidate =
    (typeof metadata?.user_name === 'string' && metadata.user_name) ||
    (user.email ? user.email.split('@')[0] : '') ||
    '';

  const sanitized = rawCandidate
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);

  const parsed = usernameSlugSchema.safeParse(sanitized);
  return parsed.success ? parsed.data : '';
}

function buildSuggestedDisplayName(user: User): string {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const candidate = metadata?.full_name ?? metadata?.name;
  return typeof candidate === 'string' ? candidate.trim().slice(0, 100) : '';
}

export default async function OnboardingPage() {
  const user = await requireSessionUser('/onboarding');
  const existingTenant = await findTenantByUserId(user.id);

  if (existingTenant) {
    redirect('/dashboard');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-6 py-12">
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <FolynLogo className="size-6" />
            <span>Folyn</span>
          </Link>
          <Badge variant="secondary">Onboarding</Badge>
        </div>
        <div className="flex items-center gap-3">
          <ColorModeToggle />
          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
            {user.email ?? user.id}
          </span>
          <form action={signOutAction}>
            <SubmitButton
              variant="outline"
              size="sm"
              pendingText="Signing out..."
            >
              Sign out
            </SubmitButton>
          </form>
        </div>
      </div>

      <ClaimSlugForm
        suggestedUsername={buildSuggestedSlug(user)}
        suggestedDisplayName={buildSuggestedDisplayName(user)}
      />
    </main>
  );
}
