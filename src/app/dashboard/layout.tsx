import Link from 'next/link';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { PublishStatusBanner } from '@/components/dashboard/PublishStatusBanner';
import { ColorModeToggle } from '@/components/theme/ColorModeToggle';
import { SubmitButton } from '@/components/ui/submit-button';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { signOutAction } from '@/server/actions/auth.actions';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, tenant } = await requireOwnedTenant({ nextPath: '/dashboard' });

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-semibold tracking-tight"
          >
            <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary font-mono text-xs text-primary-foreground">
              FL
            </span>
            <span>Folyn</span>
          </Link>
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
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <PublishStatusBanner
          username={tenant.username}
          initialPublished={tenant.isPublished}
        />

        <div className="flex flex-col gap-8 md:flex-row">
          <DashboardSidebar />
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
