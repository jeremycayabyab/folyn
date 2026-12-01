import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PortfolioAnalyticsTracker } from '@/components/portfolio/PortfolioAnalyticsTracker';
import { PublicPortfolioSkeleton } from '@/components/portfolio/PublicPortfolioSkeleton';
import { ColorModeToggle } from '@/components/theme/ColorModeToggle';
import { ThemeRenderer } from '@/components/themes/ThemeRenderer';
import type { TenantRow } from '@/db/schema';
import {
  getPublishedTenantByUsername,
  loadPortfolioViewModelForTenant,
} from '@/lib/portfolio/queries';
import { getPublicPortfolioPath } from '@/lib/tenancy/resolver';

export const revalidate = 60;

// Returning an empty array enables on-demand ISR without requiring DB access at build time.
export function generateStaticParams(): Array<{ username: string }> {
  return [];
}

interface PublicPortfolioPageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { username } = await params;
  const tenant = await getPublishedTenantByUsername(username);

  if (!tenant) {
    return {
      title: 'Portfolio Not Found — Folyn',
    };
  }

  const displayName = tenant.displayName.trim() || tenant.username;
  const title = `${displayName} (@${tenant.username}) — Folyn`;
  const description =
    tenant.headline ||
    tenant.bio ||
    `Portfolio of ${displayName} on Folyn.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      url: getPublicPortfolioPath(tenant.username),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

async function PublishedPortfolioContent({ tenant }: { tenant: TenantRow }) {
  const portfolio = await loadPortfolioViewModelForTenant(tenant);

  return (
    <PortfolioAnalyticsTracker username={portfolio.username}>
      <ThemeRenderer portfolio={portfolio} />
    </PortfolioAnalyticsTracker>
  );
}

export default async function PublicPortfolioPage({
  params,
}: PublicPortfolioPageProps) {
  const { username } = await params;
  const tenant = await getPublishedTenantByUsername(username);

  if (!tenant) {
    notFound();
  }

  return (
    <div className="relative">
      <div className="fixed top-4 right-4 z-40">
        <ColorModeToggle className="bg-background/85 shadow-xs backdrop-blur-sm" />
      </div>
      <Suspense fallback={<PublicPortfolioSkeleton />}>
        <PublishedPortfolioContent tenant={tenant} />
      </Suspense>
    </div>
  );
}
