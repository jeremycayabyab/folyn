import Link from 'next/link';
import { ExternalLink, Eye, FileText } from 'lucide-react';
import { ThemeRenderer } from '@/components/themes/ThemeRenderer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getOwnedPortfolioForPreview } from '@/lib/portfolio/queries';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import { getPublicPortfolioPath } from '@/lib/tenancy/resolver';

export const dynamic = 'force-dynamic';

export default async function DashboardPreviewPage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/preview',
  });
  const portfolio = await getOwnedPortfolioForPreview(tenant);
  const publicPath = getPublicPortfolioPath(tenant.username);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <Eye className="size-4 text-muted-foreground" />
          <span className="font-medium">Draft Preview</span>
          <Badge variant={portfolio.isPublished ? 'default' : 'secondary'}>
            {portfolio.isPublished ? 'Published' : 'Private Draft'}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {portfolio.themeKey} theme
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/preview/resume">
              <FileText className="size-3.5" />
              Printable resume
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/profile">Edit profile</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/projects">Edit projects</Link>
          </Button>
          {portfolio.isPublished ? (
            <Button size="sm" asChild>
              <Link href={publicPath} target="_blank" rel="noopener noreferrer">
                Open live site
                <ExternalLink className="size-3.5" />
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border shadow-xs">
        <ThemeRenderer portfolio={portfolio} />
      </div>
    </div>
  );
}
