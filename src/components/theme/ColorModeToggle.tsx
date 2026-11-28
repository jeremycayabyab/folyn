'use client';

import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useColorMode } from '@/components/theme/ColorModeProvider';
import type { ColorMode } from '@/lib/theme/color-mode';
import { cn } from '@/lib/utils/cn';

interface ColorModeOption {
  value: ColorMode;
  label: string;
  icon: LucideIcon;
}

const OPTIONS: readonly ColorModeOption[] = [
  { value: 'light', label: 'Light mode', icon: Sun },
  { value: 'dark', label: 'Dark mode', icon: Moon },
  { value: 'system', label: 'System theme', icon: Monitor },
] as const;

interface ColorModeToggleProps {
  className?: string;
}

/**
 * Compact 3-way segmented control for switching between Light, Dark, and System themes.
 */
export function ColorModeToggle({ className }: ColorModeToggleProps) {
  const { mode, isHydrated, setMode } = useColorMode();

  return (
    <div
      role="group"
      aria-label="Color mode"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-lg border bg-background p-0.5',
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const Icon = option.icon;
        const isActive = isHydrated && mode === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-label={option.label}
            aria-pressed={isActive}
            title={option.label}
            onClick={() => setMode(option.value)}
            className={cn(
              'inline-flex size-7 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isActive
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <Icon className="size-3.5" />
          </button>
        );
      })}
    </div>
  );
}
