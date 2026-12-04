'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Check, Eye, Loader2 } from 'lucide-react';
import type { ThemeKey } from '@/db/schema';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { THEME_DEFINITIONS } from '@/lib/portfolio/themes';
import { cn } from '@/lib/utils/cn';
import type { ThemeActionState } from '@/lib/validation/profile';
import { updateThemeAction } from '@/server/actions/profile.actions';

interface ThemeSwitcherCardProps {
  initialThemeKey: ThemeKey;
}

export function ThemeSwitcherCard({ initialThemeKey }: ThemeSwitcherCardProps) {
  const [state, formAction, isPending] = useActionState<
    ThemeActionState,
    FormData
  >(updateThemeAction, { themeKey: initialThemeKey });

  const activeTheme = state.themeKey ?? initialThemeKey;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-base">Portfolio Theme</CardTitle>
          <CardDescription>
            Switch layouts anytime—your projects, experience, and profile stay
            right where they are.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/preview">
            <Eye className="size-3.5" />
            Open preview
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {state.error ? (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {state.error}
          </div>
        ) : null}

        {state.success ? (
          <div
            role="status"
            className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
          >
            {state.success}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {THEME_DEFINITIONS.map((theme) => {
            const isSelected = activeTheme === theme.key;

            return (
              <form key={theme.key} action={formAction}>
                <input type="hidden" name="themeKey" value={theme.key} />
                <button
                  type="submit"
                  disabled={isPending || isSelected}
                  className={cn(
                    'flex h-full w-full flex-col gap-3 rounded-xl border p-4 text-left transition-all',
                    isSelected
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'hover:border-foreground/30 hover:bg-muted/40',
                    isPending && 'opacity-70',
                  )}
                >
                  <div className="w-full rounded-lg border bg-background p-3">
                    {theme.key === 'minimal' ? (
                      <div className="mx-auto max-w-36 space-y-2">
                        <div className="h-3 w-20 rounded bg-foreground/20" />
                        <div className="h-2 w-full rounded bg-muted" />
                        <div className="h-7 w-full rounded border bg-muted/40" />
                        <div className="h-7 w-full rounded border bg-muted/40" />
                      </div>
                    ) : theme.key === 'bento' ? (
                      <div className="grid grid-cols-3 gap-1.5">
                        <div className="col-span-2 h-8 rounded border bg-foreground/10" />
                        <div className="h-8 rounded border bg-muted/60" />
                        <div className="col-span-3 h-7 rounded border bg-muted/40" />
                        <div className="h-6 rounded border bg-muted/40" />
                        <div className="col-span-2 h-6 rounded border bg-muted/40" />
                      </div>
                    ) : theme.key === 'terminal' ? (
                      <div className="overflow-hidden rounded border bg-muted/20">
                        <div className="flex items-center gap-1 border-b bg-muted/60 px-2 py-1">
                          <span className="size-1.5 rounded-full bg-foreground/25" />
                          <span className="size-1.5 rounded-full bg-foreground/25" />
                          <span className="size-1.5 rounded-full bg-foreground/25" />
                        </div>
                        <div className="space-y-1.5 p-2">
                          <div className="h-2 w-16 rounded bg-foreground/25" />
                          <div className="h-5 w-full rounded border bg-background/80" />
                          <div className="h-5 w-full rounded border bg-background/80" />
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-[2fr_3fr] gap-2">
                        <div className="space-y-1.5 rounded border bg-muted/40 p-1.5">
                          <div className="size-4 rounded-full bg-foreground/20" />
                          <div className="h-2 w-10 rounded bg-foreground/20" />
                          <div className="h-1.5 w-8 rounded bg-muted-foreground/30" />
                          <div className="h-1.5 w-9 rounded bg-muted-foreground/20" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="h-6 w-full rounded border bg-muted/40" />
                          <div className="h-6 w-full rounded border bg-muted/40" />
                          <div className="h-5 w-full rounded border bg-muted/40" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-semibold tracking-tight">
                      {theme.name}
                    </span>
                    {isSelected ? (
                      <Badge variant="default" className="gap-1">
                        <Check className="size-3" />
                        Active
                      </Badge>
                    ) : isPending ? (
                      <Loader2 className="size-4 animate-spin text-muted-foreground" />
                    ) : (
                      <Badge variant="outline">Select</Badge>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {theme.description}
                  </p>
                </button>
              </form>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
