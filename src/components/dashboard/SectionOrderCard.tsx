'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import type { SectionConfig, SectionConfigItem } from '@/db/schema';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { normalizeSectionOrder } from '@/lib/portfolio/view-model';
import { cn } from '@/lib/utils/cn';
import {
  getDefaultSectionOrderCopy,
  SECTION_LABELS,
  type SectionConfigActionState,
} from '@/lib/validation/settings';
import { updateSectionConfigAction } from '@/server/actions/settings.actions';

interface SectionOrderCardProps {
  initialSectionConfig: SectionConfig | null | undefined;
}

export function SectionOrderCard({
  initialSectionConfig,
}: SectionOrderCardProps) {
  const [items, setItems] = useState<SectionConfigItem[]>(() =>
    normalizeSectionOrder(initialSectionConfig),
  );

  const [state, formAction, isPending] = useActionState<
    SectionConfigActionState,
    FormData
  >(updateSectionConfigAction, {
    status: 'idle',
    sectionConfig: { order: normalizeSectionOrder(initialSectionConfig) },
  });

  const savedOrder = state.sectionConfig
    ? normalizeSectionOrder(state.sectionConfig)
    : normalizeSectionOrder(initialSectionConfig);
  const hasUnsavedChanges =
    JSON.stringify(items) !== JSON.stringify(savedOrder);

  function moveSection(index: number, direction: -1 | 1): void {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) {
      return;
    }

    setItems((prev) => {
      const current = prev[index];
      const target = prev[targetIndex];
      if (!current || !target) {
        return prev;
      }

      const next = [...prev];
      next[index] = target;
      next[targetIndex] = current;
      return next;
    });
  }

  function toggleVisibility(index: number): void {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, visible: !item.visible } : item,
      ),
    );
  }

  function resetToDefaults(): void {
    setItems(getDefaultSectionOrderCopy());
  }

  const visibleCount = items.filter((item) => item.visible).length;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-base">
            Section Visibility &amp; Order
          </CardTitle>
          <CardDescription>
            Choose which sections appear on your public portfolio and preview,
            and arrange the order they render top-to-bottom.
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

        <div className="space-y-2">
          {items.map((item, index) => {
            const meta = SECTION_LABELS[item.key];
            return (
              <div
                key={item.key}
                className={cn(
                  'flex flex-col gap-3 rounded-lg border p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between',
                  item.visible
                    ? 'bg-background'
                    : 'bg-muted/40 opacity-75',
                )}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex size-5 items-center justify-center rounded bg-muted font-mono text-xs text-muted-foreground">
                      {index + 1}
                    </span>
                    <span className="font-medium">{meta.title}</span>
                    <Badge
                      variant={item.visible ? 'secondary' : 'outline'}
                      className="text-[11px]"
                    >
                      {item.visible ? 'Visible' : 'Hidden'}
                    </Badge>
                  </div>
                  <p className="pl-7 text-xs text-muted-foreground">
                    {meta.description}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => toggleVisibility(index)}
                    aria-label={`${item.visible ? 'Hide' : 'Show'} ${meta.title}`}
                  >
                    {item.visible ? (
                      <>
                        <Eye className="size-3.5" />
                        Shown
                      </>
                    ) : (
                      <>
                        <EyeOff className="size-3.5" />
                        Hidden
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === 0}
                    onClick={() => moveSection(index, -1)}
                    aria-label={`Move ${meta.title} up`}
                  >
                    <ArrowUp className="size-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={index === items.length - 1}
                    onClick={() => moveSection(index, 1)}
                    aria-label={`Move ${meta.title} down`}
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <form
          action={formAction}
          className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
        >
          <input
            type="hidden"
            name="sectionConfigJson"
            value={JSON.stringify({ order: items })}
          />

          <p className="text-xs text-muted-foreground">
            {visibleCount} of {items.length} sections visible
            {hasUnsavedChanges ? ' · Unsaved changes' : ''}
          </p>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetToDefaults}
              disabled={isPending}
            >
              <RotateCcw className="size-3.5" />
              Reset order
            </Button>

            <Button type="submit" disabled={isPending || !hasUnsavedChanges}>
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save layout'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
