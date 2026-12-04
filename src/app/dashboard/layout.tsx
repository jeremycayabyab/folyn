import Link from 'next/link';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { PublishStatusBanner } from '@/components/dashboard/PublishStatusBanner';
import { ColorModeToggle } from '@/components/theme/ColorModeToggle';
import { FolynLogo } from '@/components/ui/FolynLogo';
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
    <div className="min-h-screen bg-muted/20 print:min-h-0 print:bg-white">
      <header className="border-b bg-background print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-semibold tracking-tight"
          >
            <FolynLogo className="size-6" />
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

      <div className="mx-auto max-w-6xl space-y-6 px-6 py-8 print:max-w-none print:space-y-0 print:p-0">
        <div className="print:hidden">
          <PublishStatusBanner
            username={tenant.username}
            initialPublished={tenant.isPublished}
          />
        </div>

        <div className="flex flex-col gap-8 md:flex-row print:block">
          <div className="print:hidden">
            <DashboardSidebar />
          </div>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
