import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ThemeRenderer } from '@/components/themes/ThemeRenderer';
import { getPublicPortfolioByUsername } from '@/lib/portfolio/queries';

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

  return {
    title: `${portfolio.profile.displayName} (@${portfolio.username}) — Folyn`,
    description:
      portfolio.profile.headline ||
      portfolio.profile.bio ||
      `Portfolio of ${portfolio.profile.displayName} on Folyn.`,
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
