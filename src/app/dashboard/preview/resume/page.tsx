import Link from 'next/link';
import { ArrowLeft, ExternalLink, FileText } from 'lucide-react';
import { PrintableResume } from '@/components/portfolio/PrintableResume';
import { PrintResumeButton } from '@/components/portfolio/PrintResumeButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getSiteUrl } from '@/lib/env';
import { getOwnedPortfolioForPreview } from '@/lib/portfolio/queries';
import { requireOwnedTenant } from '@/lib/tenancy/auth';
import {
  getPublicPortfolioPath,
  getPublicResumePath,
} from '@/lib/tenancy/resolver';

export const dynamic = 'force-dynamic';

export default async function DashboardResumePreviewPage() {
  const { tenant } = await requireOwnedTenant({
    nextPath: '/dashboard/preview/resume',
  });
  const portfolio = await getOwnedPortfolioForPreview(tenant);
  const publicResumePath = getPublicResumePath(tenant.username);
  const fullPortfolioUrl = new URL(
    getPublicPortfolioPath(tenant.username),
    getSiteUrl(),
  ).toString();

  return (
    <div className="space-y-4 print:space-y-0">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <FileText className="size-4 text-muted-foreground" />
          <span className="font-medium">Printable Resume Preview</span>
          <Badge variant={portfolio.isPublished ? 'default' : 'secondary'}>
            {portfolio.isPublished ? 'Published' : 'Private Draft'}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/preview">
              <ArrowLeft className="size-3.5" />
              Portfolio preview
            </Link>
          </Button>
          {portfolio.isPublished ? (
            <Button variant="outline" size="sm" asChild>
              <Link
                href={publicResumePath}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open live resume
                <ExternalLink className="size-3.5" />
              </Link>
            </Button>
          ) : null}
          <PrintResumeButton />
        </div>
      </div>

      <PrintableResume
        portfolio={portfolio}
        portfolioUrl={fullPortfolioUrl}
      />
    </div>
  );
}
