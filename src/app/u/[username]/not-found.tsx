import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function PublicPortfolioNotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
        404 · Not Found
      </p>
      <h1 className="text-2xl font-bold tracking-tight">
        Portfolio not found
      </h1>
      <p className="text-sm text-muted-foreground">
        This portfolio link doesn&apos;t exist yet or is still set to private.
      </p>
      <Button asChild>
        <Link href="/">Back to Folyn</Link>
      </Button>
    </main>
  );
}
