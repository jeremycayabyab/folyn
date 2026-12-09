'use client';

import { useState, type CSSProperties } from 'react';
import {
  Briefcase,
  Check,
  ExternalLink,
  FileText,
  FolderGit2,
  MapPin,
  Sparkles,
  Star,
  Terminal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

type PreviewThemeKey = 'minimal' | 'bento' | 'terminal' | 'split';

const PREVIEW_THEMES: ReadonlyArray<{
  key: PreviewThemeKey;
  label: string;
  tagline: string;
}> = [
  {
    key: 'minimal',
    label: 'Minimal',
    tagline: 'Clean single-column layout focused on typography and clarity.',
  },
  {
    key: 'bento',
    label: 'Bento',
    tagline: 'Modular grid highlighting featured work, stats, and stack.',
  },
  {
    key: 'terminal',
    label: 'Terminal',
    tagline: 'Monospace command-line layout built for developers.',
  },
  {
    key: 'split',
    label: 'Split',
    tagline: 'Sticky profile sidebar paired with numbered section navigation.',
  },
];

const ACCENT_SWATCHES = [
  { label: 'Blue', value: '#2563eb' },
  { label: 'Violet', value: '#7c3aed' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Amber', value: '#d97706' },
] as const;

const SAMPLE_PROJECTS = [
  {
    title: 'CloudPulse Monitor',
    summary: 'Real-time uptime dashboard with webhook alerts and latency charts.',
    tags: ['TypeScript', 'Next.js', 'SQL'],
    featured: true,
  },
  {
    title: 'SnapForm CLI',
    summary: 'Zero-config form generator that scaffolds validated web forms in seconds.',
    tags: ['Node.js', 'CLI'],
    featured: false,
  },
] as const;

const SAMPLE_SKILLS = ['TypeScript', 'React', 'Next.js', 'Node.js', 'SQL', 'Tailwind'] as const;

export function ThemePreviewShowcase() {
  const [activeTheme, setActiveTheme] = useState<PreviewThemeKey>('bento');
  const [accentColor, setAccentColor] = useState<string>(
    ACCENT_SWATCHES[0].value,
  );

  const currentMeta =
    PREVIEW_THEMES.find((t) => t.key === activeTheme) ?? PREVIEW_THEMES[0];

  const accentStyle = {
    '--portfolio-accent': accentColor,
  } as CSSProperties;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Preview portfolio themes"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border bg-muted/40 p-1"
        >
          {PREVIEW_THEMES.map((theme) => {
            const isSelected = activeTheme === theme.key;
            return (
              <button
                key={theme.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTheme(theme.key)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isSelected
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {theme.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Accent:</span>
          <div
            role="group"
            aria-label="Preview accent color"
            className="flex items-center gap-1.5"
          >
            {ACCENT_SWATCHES.map((swatch) => {
              const isSelected = accentColor === swatch.value;
              return (
                <button
                  key={swatch.value}
                  type="button"
                  aria-label={`${swatch.label} accent`}
                  aria-pressed={isSelected}
                  onClick={() => setAccentColor(swatch.value)}
                  className={cn(
                    'inline-flex size-6 items-center justify-center rounded-full border border-foreground/15 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    isSelected ? 'scale-110 ring-2 ring-ring ring-offset-1' : 'opacity-80 hover:opacity-100',
                  )}
                  style={{ backgroundColor: swatch.value }}
                >
                  {isSelected ? <Check className="size-3 text-white" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mock Browser Window */}
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-foreground/20" />
            <span className="size-2.5 rounded-full bg-foreground/20" />
            <span className="size-2.5 rounded-full bg-foreground/20" />
          </div>
          <div className="rounded-md border bg-background px-3 py-0.5 font-mono text-[11px] text-muted-foreground">
            folyn.vercel.app/u/mayalin
          </div>
          <span className="hidden text-[11px] text-muted-foreground sm:inline">
            {currentMeta?.label} theme
          </span>
        </div>

        <div
          role="tabpanel"
          aria-label={`${currentMeta?.label} theme preview`}
          style={accentStyle}
          className="bg-background p-5 sm:p-7"
        >
          {activeTheme === 'minimal' ? (
            <div className="mx-auto max-w-2xl space-y-6">
              <div className="space-y-3 border-b pb-5">
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex size-12 shrink-0 items-center justify-center rounded-full font-mono text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--portfolio-accent)' }}
                  >
                    ML
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-lg font-bold tracking-tight">Maya Lin</p>
                      <Badge variant="outline" className="gap-1.5 rounded-full text-[11px]">
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: 'var(--portfolio-accent)' }}
                        />
                        Open to work
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Full-Stack Software Engineer · Manila, PH
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Building fast web apps, clean developer tools, and reliable APIs with TypeScript and React.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-white"
                    style={{ backgroundColor: 'var(--portfolio-accent)' }}
                  >
                    <FileText className="size-3.5" />
                    Resume
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium text-muted-foreground">
                    maya@example.com
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Projects
                </p>
                <div className="space-y-2.5">
                  {SAMPLE_PROJECTS.map((project) => (
                    <div
                      key={project.title}
                      className="rounded-xl border bg-card p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold">{project.title}</p>
                          {project.featured ? (
                            <Badge
                              variant="secondary"
                              className="gap-1 font-mono text-[10px]"
                              style={{ color: 'var(--portfolio-accent)' }}
                            >
                              <Star className="size-2.5 fill-current" />
                              Featured
                            </Badge>
                          ) : null}
                        </div>
                        <span
                          className="inline-flex items-center gap-1 text-xs font-medium"
                          style={{ color: 'var(--portfolio-accent)' }}
                        >
                          Live site
                          <ExternalLink className="size-3" />
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {project.summary}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="font-mono text-[10px]">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : activeTheme === 'bento' ? (
            <div className="mx-auto max-w-4xl space-y-4">
              <div className="grid gap-4 md:grid-cols-12">
                <div className="rounded-2xl border bg-card p-5 shadow-xs md:col-span-8">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex size-12 shrink-0 items-center justify-center rounded-2xl font-mono text-sm font-semibold text-white"
                      style={{ backgroundColor: 'var(--portfolio-accent)' }}
                    >
                      ML
                    </div>
                    <div className="min-w-0">
                      <p className="text-lg font-bold tracking-tight">Maya Lin</p>
                      <p className="text-xs text-muted-foreground">
                        Full-Stack Software Engineer
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    Building fast web apps, clean developer tools, and reliable APIs with TypeScript and React.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white"
                      style={{ backgroundColor: 'var(--portfolio-accent)' }}
                    >
                      <FileText className="size-3.5" />
                      Resume
                    </span>
                    <Badge variant="outline" className="gap-1.5 rounded-full text-[11px]">
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: 'var(--portfolio-accent)' }}
                      />
                      Open to work
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-xs md:col-span-4">
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    At a Glance
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border bg-muted/30 p-2.5">
                      <FolderGit2 className="size-3.5 text-muted-foreground" />
                      <p className="mt-1 font-mono text-lg font-bold">6</p>
                      <p className="text-[11px] text-muted-foreground">Projects</p>
                    </div>
                    <div className="rounded-xl border bg-muted/30 p-2.5">
                      <Briefcase className="size-3.5 text-muted-foreground" />
                      <p className="mt-1 font-mono text-lg font-bold">3</p>
                      <p className="text-[11px] text-muted-foreground">Roles</p>
                    </div>
                  </div>
                  <p className="mt-3 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <MapPin className="size-3" />
                    Manila, PH · Remote
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-12">
                <div className="rounded-2xl border bg-card p-5 shadow-xs md:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">
                        {SAMPLE_PROJECTS[0].title}
                      </p>
                      <Badge
                        variant="secondary"
                        className="gap-1 font-mono text-[10px]"
                        style={{ color: 'var(--portfolio-accent)' }}
                      >
                        <Star className="size-2.5 fill-current" />
                        Featured
                      </Badge>
                    </div>
                    <span
                      className="text-xs font-medium"
                      style={{ color: 'var(--portfolio-accent)' }}
                    >
                      Live site ↗
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {SAMPLE_PROJECTS[0].summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {SAMPLE_PROJECTS[0].tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="font-mono text-[10px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border bg-card p-5 shadow-xs md:col-span-5">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    <Sparkles className="size-3" />
                    Core Stack
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {SAMPLE_SKILLS.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-[11px]">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : activeTheme === 'terminal' ? (
            <div className="mx-auto max-w-3xl overflow-hidden rounded-xl border bg-card">
              <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2 font-mono text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Terminal className="size-3.5" style={{ color: 'var(--portfolio-accent)' }} />
                  mayalin@folyn:~
                </span>
                <span>zsh</span>
              </div>
              <div className="space-y-5 p-5 font-mono">
                <div className="space-y-1.5">
                  <p className="text-xs" style={{ color: 'var(--portfolio-accent)' }}>
                    $ whoami
                  </p>
                  <p className="text-lg font-bold tracking-tight">Maya Lin</p>
                  <p className="font-sans text-xs text-muted-foreground sm:text-sm">
                    Full-Stack Software Engineer · Building fast web apps and developer tools.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium text-white"
                      style={{ backgroundColor: 'var(--portfolio-accent)' }}
                    >
                      ./resume
                    </span>
                    <span className="rounded border px-2.5 py-1 text-[11px] text-muted-foreground">
                      maya@example.com
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs" style={{ color: 'var(--portfolio-accent)' }}>
                    $ ls -la ./projects
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {SAMPLE_PROJECTS.map((project) => (
                      <div
                        key={project.title}
                        className="rounded-lg border bg-background/80 p-3.5"
                      >
                        <p className="text-xs font-semibold">{project.title}</p>
                        <p className="mt-1 font-sans text-xs text-muted-foreground">
                          {project.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-4xl">
              <div className="grid gap-6 md:grid-cols-12">
                <div className="space-y-4 md:col-span-5 md:border-r md:pr-6">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex size-11 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold text-white"
                      style={{ backgroundColor: 'var(--portfolio-accent)' }}
                    >
                      ML
                    </div>
                    <div>
                      <p className="text-base font-bold tracking-tight">Maya Lin</p>
                      <p className="text-xs text-muted-foreground">
                        Full-Stack Software Engineer
                      </p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Building fast web apps, clean developer tools, and reliable APIs.
                  </p>
                  <div className="space-y-1.5 pt-1 font-mono text-[11px] uppercase">
                    <div className="flex items-center justify-between font-semibold text-foreground">
                      <span>01 Projects</span>
                      <span
                        className="h-1.5 w-8 rounded-full"
                        style={{ backgroundColor: 'var(--portfolio-accent)' }}
                      />
                    </div>
                    <div className="text-muted-foreground">02 Experience</div>
                    <div className="text-muted-foreground">03 Skills</div>
                  </div>
                </div>

                <div className="space-y-3 md:col-span-7">
                  {SAMPLE_PROJECTS.map((project) => (
                    <div
                      key={project.title}
                      className="rounded-xl border bg-card p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">{project.title}</p>
                        {project.featured ? (
                          <span
                            className="font-mono text-[10px] font-medium"
                            style={{ color: 'var(--portfolio-accent)' }}
                          >
                            ★ Featured
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {project.summary}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="font-mono text-[10px]">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        {currentMeta?.tagline}
      </p>
    </div>
  );
}
