import Link from 'next/link';
import { ArrowRight, Code2, Eye, Layers, ShieldCheck } from 'lucide-react';
import { ColorModeToggle } from '@/components/theme/ColorModeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const FEATURES = [
  {
    title: 'Claim Your /u/[username] URL',
    description:
      'Pick a clean personal handle backed by reserved-slug protection and pluggable tenant resolution.',
    icon: Code2,
  },
  {
    title: 'Strict Tenant Isolation',
    description:
      'Every dashboard mutation resolves ownership on the server and enforces defense-in-depth PostgreSQL RLS.',
    icon: ShieldCheck,
  },
  {
    title: 'Private Draft Preview',
    description:
      'Edit projects, experience, and skills privately in /dashboard/preview before flipping your portfolio live.',
    icon: Eye,
  },
  {
    title: 'Switchable Themes',
    description:
      'Minimal, Bento, and Terminal themes render from one typed PortfolioViewModel contract with zero database coupling.',
    icon: Layers,
  },
] as const;

export default function MarketingHomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary font-mono text-xs text-primary-foreground">
              FL
            </span>
            <span>Folyn</span>
          </Link>
          <nav className="flex items-center gap-3">
            <ColorModeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard">Dashboard</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-6 py-16">
        <section className="flex flex-col items-start gap-6">
          <Badge variant="secondary" className="font-mono">
            Portfolio Engine for Developers &amp; Builders
          </Badge>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Build, preview, and publish your portfolio from one clean engine.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Built for developers and builders: claim a unique <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">/u/username</code> route, curate your projects and experience in a private workspace, and switch between curated themes without rewriting your data.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/login">
                Get started
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/api/health">System health</Link>
            </Button>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title}>
                <CardHeader>
                  <div className="mb-2 inline-flex size-9 items-center justify-center rounded-lg border bg-muted/50">
                    <Icon className="size-4 text-foreground" />
                  </div>
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            );
          })}
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Built with Next.js App Router, Drizzle ORM, Supabase, Tailwind CSS, and strict TypeScript.
      </footer>
    </div>
  );
}
