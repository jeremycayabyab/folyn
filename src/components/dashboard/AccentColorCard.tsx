'use client';

import { useActionState, useState, type CSSProperties } from 'react';
import { Check, Loader2, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils/cn';
import {
  ACCENT_COLOR_PRESETS,
  HEX_COLOR_REGEX,
  type AccentActionState,
} from '@/lib/validation/settings';
import { updateAccentColorAction } from '@/server/actions/settings.actions';

interface AccentColorCardProps {
  initialAccentColor: string;
}

export function AccentColorCard({ initialAccentColor }: AccentColorCardProps) {
  const [state, formAction, isPending] = useActionState<
    AccentActionState,
    FormData
  >(updateAccentColorAction, {
    status: 'idle',
    accentColor: initialAccentColor,
  });

  const [hexInput, setHexInput] = useState(initialAccentColor);
  const validHex = HEX_COLOR_REGEX.test(hexInput.trim())
    ? hexInput.trim().toLowerCase()
    : (state.accentColor ?? initialAccentColor);

  const savedAccent = state.accentColor ?? initialAccentColor;
  const hasChanges = validHex !== savedAccent.toLowerCase();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Palette className="size-4 text-muted-foreground" />
          <CardTitle className="text-base">Accent Color</CardTitle>
        </div>
        <CardDescription>
          Sets <code className="text-xs">--portfolio-accent</code> across links,
          highlights, badges, and section accents in Minimal, Bento, and
          Terminal themes.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {state.status === 'error' && state.message ? (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {state.message}
          </div>
        ) : null}

        {state.status === 'success' && state.message ? (
          <div
            role="status"
            className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
          >
            {state.message}
          </div>
        ) : null}

        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Curated presets
            </Label>
            <div className="flex flex-wrap gap-2">
              {ACCENT_COLOR_PRESETS.map((preset) => {
                const isSelected = validHex === preset.value.toLowerCase();
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setHexInput(preset.value)}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                      isSelected
                        ? 'border-foreground bg-muted text-foreground'
                        : 'border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground',
                    )}
                  >
                    <span
                      className="inline-flex size-3.5 items-center justify-center rounded-full border border-foreground/15"
                      style={{ backgroundColor: preset.value }}
                    >
                      {isSelected ? (
                        <Check className="size-2.5 text-white" />
                      ) : null}
                    </span>
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="accent-picker">Color picker</Label>
              <div className="flex items-center gap-2">
                <input
                  id="accent-picker"
                  type="color"
                  aria-label="Pick accent color"
                  value={validHex}
                  onChange={(event) => setHexInput(event.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-md border border-input bg-background p-1"
                />
                <div className="w-36">
                  <Label htmlFor="accentColor" className="sr-only">
                    Hex value
                  </Label>
                  <Input
                    id="accentColor"
                    name="accentColor"
                    value={hexInput}
                    onChange={(event) => setHexInput(event.target.value)}
                    placeholder="#2563eb"
                    maxLength={7}
                    className="font-mono text-sm"
                  />
                </div>
              </div>
            </div>

            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : hasChanges ? (
                'Save accent color'
              ) : (
                'Saved'
              )}
            </Button>
          </div>

          <div
            className="flex select-none flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 px-4 py-3"
            style={{ '--portfolio-accent': validHex } as CSSProperties}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="size-3 rounded-full"
                style={{ backgroundColor: 'var(--portfolio-accent)' }}
              />
              <span className="text-xs font-medium text-muted-foreground">
                Color preview
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                style={{ backgroundColor: 'var(--portfolio-accent)' }}
              >
                Sample badge
              </span>
            </div>
            <span
              className="text-xs font-medium underline underline-offset-4"
              style={{ color: 'var(--portfolio-accent)' }}
            >
              Sample accent link
            </span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
