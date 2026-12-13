import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Code2,
  Eye,
  FileText,
  FolderGit2,
  Layers,
} from 'lucide-react';
import { ThemePreviewShowcase } from '@/components/marketing/ThemePreviewShowcase';
import { ColorModeToggle } from '@/components/theme/ColorModeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FolynLogo } from '@/components/ui/FolynLogo';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const FEATURES = [
  {
    title: 'Your Personal Portfolio Link',
    description:
      'Claim a clean, memorable link to share on resumes, social profiles, and job applications.',
    icon: Code2,
  },
  {
    title: '4 Switchable Themes',
    description:
      'Switch between Minimal, Bento, Terminal, and Split layouts anytime while keeping all your content intact.',
    icon: Layers,
  },
  {
    title: '1-Click GitHub Import',
    description:
      'Pull your public GitHub repositories straight into your projects list without copy-pasting or duplicates.',
    icon: FolderGit2,
  },
  {
    title: 'Printable & PDF Resumes',
    description:
      'Upload your own PDF resume or share a clean, auto-generated printable resume built from your profile.',
    icon: FileText,
  },
  {
    title: 'Private Draft Preview',
    description:
      'Every workspace starts private so you can refine your portfolio and resume before going live.',
    icon: Eye,
  },
  {
    title: 'Simple Visitor Insights',
    description:
      'See page views, link clicks, and top traffic sources without cookies or personal tracking.',
    icon: BarChart3,
  },
] as const;

const STEPS = [
  {
    number: '01',
    title: 'Claim your link',
    description:
      'Sign in with GitHub or email and reserve your personal Folyn handle in seconds.',
  },
  {
    number: '02',
    title: 'Add your work',
    description:
      'Import repositories from GitHub and organize your projects, experience, education, and skills.',
  },
  {
    number: '03',
    title: 'Pick a theme & publish',
    description:
      'Preview your portfolio and printable resume privately, then publish with a single click.',
  },
] as const;

export default function MarketingHomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight"
          >
            <FolynLogo className="size-6" />
            <span>Folyn</span>
          </Link>
          <nav aria-label="Primary navigation" className="flex items-center gap-3">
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

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 px-6 py-14 sm:py-16">
        {/* Hero */}
        <section className="flex flex-col items-start gap-6">
          <Badge variant="secondary" className="font-mono">
            Portfolios for Developers &amp; Builders
          </Badge>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Build, preview, and publish your portfolio in minutes.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Claim your personal Folyn link, import projects from GitHub, switch
            between 4 clean themes anytime, and share an auto-generated
            printable resume—all from one private dashboard.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link href="/signup">
                Get started
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/u/alexrivera" prefetch={false}>View live demo</Link>
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <a href="#themes">Explore themes</a>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Free to use · Private drafts by default · Light &amp; dark mode
            included
          </p>
        </section>

        {/* Interactive Theme Preview */}
        <section id="themes" className="scroll-mt-24 space-y-5">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Live Preview
            </p>
            <h2 className="text-2xl font-bold tracking-tight">
              One profile, four distinct themes
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Click any layout or accent color below to see how your portfolio
              adapts—no rebuilding or re-entering content required.
            </p>
          </div>

          <ThemePreviewShowcase />
        </section>

        {/* How It Works */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              How It Works
            </p>
            <h2 className="text-2xl font-bold tracking-tight">
              From blank page to live link in three steps
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="space-y-2 rounded-xl border bg-card p-5"
              >
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  {step.number}
                </span>
                <h3 className="text-base font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Features Grid */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Everything Included
            </p>
            <h2 className="text-2xl font-bold tracking-tight">
              Built for sharing your best work
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                </Card>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-2xl border bg-muted/30 p-8 text-center sm:p-10">
          <div className="mx-auto max-w-xl space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">
              Ready to put your work in one place?
            </h2>
            <p className="text-sm text-muted-foreground">
              Claim your personal Folyn link now and publish whenever your
              portfolio is ready.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button size="lg" asChild>
                <Link href="/signup">
                  Create your free portfolio
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 text-xs text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <FolynLogo className="size-4" />
            <span>Folyn — Build and share your portfolio with confidence.</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/u/alexrivera"
              prefetch={false}
              className="hover:text-foreground"
            >
              Live demo
            </Link>
            <a href="#themes" className="hover:text-foreground">
              Themes
            </a>
            <Link href="/signup" className="hover:text-foreground">
              Create account
            </Link>
            <Link href="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
