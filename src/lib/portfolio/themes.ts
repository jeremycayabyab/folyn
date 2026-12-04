import type { ThemeKey } from '@/db/schema';

export const THEME_KEYS = [
  'minimal',
  'bento',
  'terminal',
  'split',
] as const satisfies readonly ThemeKey[];

export interface ThemeDefinition {
  key: ThemeKey;
  name: string;
  description: string;
  available: boolean;
}

export const THEME_DEFINITIONS: readonly ThemeDefinition[] = [
  {
    key: 'minimal',
    name: 'Minimal',
    description:
      'Clean editorial single-column layout focused on typography and readability.',
    available: true,
  },
  {
    key: 'bento',
    name: 'Bento',
    description:
      'Modular grid layout highlighting featured projects, skills, and links.',
    available: true,
  },
  {
    key: 'terminal',
    name: 'Terminal',
    description:
      'Monospace developer CLI layout with command-style section headers and crisp contrast.',
    available: true,
  },
  {
    key: 'split',
    name: 'Split',
    description:
      'Sticky profile sidebar paired with a scrollable narrative stream and section jump links.',
    available: true,
  },
] as const;

export function isValidThemeKey(value: string): value is ThemeKey {
  return (
    value === 'minimal' ||
    value === 'bento' ||
    value === 'terminal' ||
    value === 'split'
  );
}

export function resolveThemeKey(
  value: string | null | undefined,
): ThemeKey {
  if (value && isValidThemeKey(value)) {
    return value;
  }
  return 'minimal';
}

export function getThemeName(themeKey: ThemeKey): string {
  const match = THEME_DEFINITIONS.find((theme) => theme.key === themeKey);
  return match?.name ?? 'Minimal';
}
