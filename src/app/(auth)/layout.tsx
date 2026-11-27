import Link from 'next/link';

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 font-semibold tracking-tight"
      >
        <span className="inline-flex size-8 items-center justify-center rounded-md bg-primary font-mono text-xs text-primary-foreground">
          FL
        </span>
        <span className="text-lg">Folyn</span>
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
