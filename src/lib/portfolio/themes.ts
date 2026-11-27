import type { ThemeKey } from '@/db/schema';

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
] as const;

export function isValidThemeKey(value: string): value is ThemeKey {
  return value === 'minimal' || value === 'bento';
}

export function resolveThemeKey(
  value: string | null | undefined,
): ThemeKey {
  if (value && isValidThemeKey(value)) {
    return value;
  }
  return 'minimal';
}
