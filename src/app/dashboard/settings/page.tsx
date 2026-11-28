import Link from 'next/link';
import { ExternalLink, Palette } from 'lucide-react';
import { SectionOrderCard } from '@/components/dashboard/SectionOrderCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { getPublicPortfolioPath } from '@/lib/tenancy/resolver';

export const dynamic = 'force-dynamic';

export default async function DashboardSettingsPage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/settings',
  });

  const publicPath = getPublicPortfolioPath(tenant.username);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Control which sections appear on your portfolio and the order visitors
          read them.
        </p>
      </div>

      <SectionOrderCard initialSectionConfig={tenant.sectionConfig} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Site &amp; Theme Summary</CardTitle>
          <CardDescription>
            Quick reference for your active public URL, publishing status, and
            theme tokens.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1 rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Public handle</p>
              <p className="font-mono text-sm font-medium">{publicPath}</p>
            </div>

            <div className="space-y-1 rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Publish status</p>
              <div>
                <Badge variant={tenant.isPublished ? 'default' : 'secondary'}>
                  {tenant.isPublished ? 'Published' : 'Draft'}
                </Badge>
              </div>
            </div>

            <div className="space-y-1 rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Active accent</p>
              <div className="flex items-center gap-2">
                <span
                  className="size-3.5 rounded-full border border-foreground/15"
                  style={{ backgroundColor: tenant.accentColor }}
                />
                <span className="font-mono text-sm">{tenant.accentColor}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/profile">
                <Palette className="size-3.5" />
                Change theme &amp; accent
              </Link>
            </Button>

            {tenant.isPublished ? (
              <Button variant="outline" size="sm" asChild>
                <Link href={publicPath} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-3.5" />
                  View live portfolio
                </Link>
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
