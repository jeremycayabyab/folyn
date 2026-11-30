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
    title: 'Your Personal Portfolio Link',
    description:
      'Claim a clean, memorable link to share on your resume, social profiles, and job applications.',
    icon: Code2,
  },
  {
    title: 'Private Until You’re Ready',
    description:
      'Your workspace stays private by default so you can build and refine your profile before going live.',
    icon: ShieldCheck,
  },
  {
    title: 'Live Draft Preview',
    description:
      'Preview your full portfolio anytime before publishing changes to visitors.',
    icon: Eye,
  },
  {
    title: 'Switchable Themes',
    description:
      'Switch between Minimal, Bento, and Terminal layouts anytime while keeping all of your content intact.',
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
            Portfolios for Developers &amp; Builders
          </Badge>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Build, preview, and publish your portfolio in minutes.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Claim your personal Folyn link, organize your projects, experience,
            education, and skills in a private dashboard, and switch themes
            anytime without starting over.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/login">
                Get started
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/signup">Create account</Link>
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
        Folyn — Build and share your portfolio with confidence.
      </footer>
    </div>
  );
}
