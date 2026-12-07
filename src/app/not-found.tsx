import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FolynLogo } from '@/components/ui/FolynLogo';

export default function RootNotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-5 px-6 text-center">
      <Link
        href="/"
        className="flex items-center gap-2 font-semibold tracking-tight"
      >
        <FolynLogo className="size-6" />
        <span>Folyn</span>
      </Link>

      <div className="space-y-2">
        <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
          404 · Not Found
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
        <p className="text-sm text-muted-foreground">
          The page you are looking for doesn&apos;t exist or may have moved.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/dashboard">Go to dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
