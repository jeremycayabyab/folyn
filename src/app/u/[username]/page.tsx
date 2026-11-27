import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ThemeRenderer } from '@/components/themes/ThemeRenderer';
import { getPublicPortfolioByUsername } from '@/lib/portfolio/queries';
import { getPublicPortfolioPath } from '@/lib/tenancy/resolver';

export const dynamic = 'force-dynamic';

interface PublicPortfolioPageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: PublicPortfolioPageProps): Promise<Metadata> {
  const { username } = await params;
  const portfolio = await getPublicPortfolioByUsername(username);

  if (!portfolio) {
    return {
      title: 'Portfolio Not Found — Folyn',
    };
  }

  const title = `${portfolio.profile.displayName} (@${portfolio.username}) — Folyn`;
  const description =
    portfolio.profile.headline ||
    portfolio.profile.bio ||
    `Portfolio of ${portfolio.profile.displayName} on Folyn.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      url: getPublicPortfolioPath(portfolio.username),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function PublicPortfolioPage({
  params,
}: PublicPortfolioPageProps) {
  const { username } = await params;
  const portfolio = await getPublicPortfolioByUsername(username);

  if (!portfolio) {
    notFound();
  }

  return <ThemeRenderer portfolio={portfolio} />;
}
