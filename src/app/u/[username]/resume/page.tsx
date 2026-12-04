import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileText } from 'lucide-react';
import { PortfolioAnalyticsTracker } from '@/components/portfolio/PortfolioAnalyticsTracker';
import { PrintableResume } from '@/components/portfolio/PrintableResume';
import { PrintResumeButton } from '@/components/portfolio/PrintResumeButton';
import { Button } from '@/components/ui/button';
import { getSiteUrl } from '@/lib/env';
import {
  getPublishedTenantByUsername,
  loadPortfolioViewModelForTenant,
} from '@/lib/portfolio/queries';
import {
  getPublicPortfolioPath,
  getPublicResumePath,
} from '@/lib/tenancy/resolver';

export const revalidate = 60;

export function generateStaticParams(): Array<{ username: string }> {
  return [];
}

interface PublicResumePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: PublicResumePageProps): Promise<Metadata> {
  const { username } = await params;
  const tenant = await getPublishedTenantByUsername(username);

  if (!tenant) {
    return {
      title: 'Resume Not Found — Folyn',
    };
  }

  const displayName = tenant.displayName.trim() || tenant.username;
  const title = `${displayName} — Resume | Folyn`;
  const description =
    tenant.headline || `Printable resume for ${displayName} on Folyn.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      url: getPublicResumePath(tenant.username),
    },
  };
}

export default async function PublicResumePage({
  params,
}: PublicResumePageProps) {
  const { username } = await params;
  const tenant = await getPublishedTenantByUsername(username);

  if (!tenant) {
    notFound();
  }

  const portfolio = await loadPortfolioViewModelForTenant(tenant);
  const portfolioPath = getPublicPortfolioPath(portfolio.username);
  const fullPortfolioUrl = new URL(portfolioPath, getSiteUrl()).toString();

  return (
    <PortfolioAnalyticsTracker username={portfolio.username}>
      <div className="min-h-screen bg-muted/30 px-4 py-6 sm:px-6 sm:py-10 print:min-h-0 print:bg-white print:p-0">
        <div className="mx-auto mb-6 flex max-w-[820px] flex-wrap items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3 shadow-xs print:hidden">
          <Button variant="ghost" size="sm" asChild>
            <Link href={portfolioPath}>
              <ArrowLeft className="size-3.5" />
              Back to portfolio
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {portfolio.profile.resumeUrl ? (
              <Button variant="outline" size="sm" asChild>
                <a
                  href={portfolio.profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-analytics-event="resume_click"
                >
                  <FileText className="size-3.5" />
                  Uploaded PDF
                </a>
              </Button>
            ) : null}

            <PrintResumeButton trackAnalytics />
          </div>
        </div>

        <PrintableResume
          portfolio={portfolio}
          portfolioUrl={fullPortfolioUrl}
        />
      </div>
    </PortfolioAnalyticsTracker>
  );
}
