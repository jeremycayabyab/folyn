export type ColorMode = 'light' | 'dark' | 'system';
export type ResolvedColorMode = 'light' | 'dark';

export const COLOR_MODE_STORAGE_KEY = 'folyn-color-mode';
export const COLOR_MODES = [
  'light',
  'dark',
  'system',
] as const satisfies readonly ColorMode[];

/**
 * Normalizes a persisted or user-provided color mode string, defaulting to `'system'`.
 */
export function parseColorMode(raw: string | null | undefined): ColorMode {
  const normalized = raw?.trim().toLowerCase();
  if (normalized === 'light' || normalized === 'dark' || normalized === 'system') {
    return normalized;
  }
  return 'system';
}

/**
 * Resolves `'light' | 'dark' | 'system'` into an effective `'light' | 'dark'` theme.
 */
export function resolveColorMode(
  mode: ColorMode,
  prefersDark: boolean,
): ResolvedColorMode {
  if (mode === 'system') {
    return prefersDark ? 'dark' : 'light';
  }
  return mode;
}

/**
 * Cycles through `'light' -> 'dark' -> 'system' -> 'light'`.
 */
export function getNextColorMode(mode: ColorMode): ColorMode {
  if (mode === 'light') return 'dark';
  if (mode === 'dark') return 'system';
  return 'light';
}

/**
 * Blocking pre-paint initialization script executed in `<head>` to apply the
 * `.dark` class before React hydration and prevent light/dark flicker.
 */
export const COLOR_MODE_INIT_SCRIPT = `(function(){try{var k='${COLOR_MODE_STORAGE_KEY}';var raw=window.localStorage.getItem(k);var mode=raw==='light'||raw==='dark'||raw==='system'?raw:'system';var prefersDark=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-color-scheme: dark)').matches;var isDark=mode==='dark'||(mode==='system'&&prefersDark);var root=document.documentElement;root.classList.toggle('dark',isDark);root.style.colorScheme=isDark?'dark':'light';}catch(_e){}})();`;
