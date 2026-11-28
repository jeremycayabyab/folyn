import { describe, expect, it } from 'vitest';
import {
  COLOR_MODE_INIT_SCRIPT,
  COLOR_MODE_STORAGE_KEY,
  COLOR_MODES,
  getNextColorMode,
  parseColorMode,
  resolveColorMode,
} from '@/lib/theme/color-mode';

describe('Color mode helpers & pre-paint script', () => {
  it('normalizes stored and raw values safely with system fallback', () => {
    expect(COLOR_MODES).toEqual(['light', 'dark', 'system']);
    expect(parseColorMode('light')).toBe('light');
    expect(parseColorMode(' DARK ')).toBe('dark');
    expect(parseColorMode('System')).toBe('system');
    expect(parseColorMode('')).toBe('system');
    expect(parseColorMode('invalid')).toBe('system');
    expect(parseColorMode(null)).toBe('system');
    expect(parseColorMode(undefined)).toBe('system');
  });

  it('resolves explicit and system modes against OS preference', () => {
    expect(resolveColorMode('light', true)).toBe('light');
    expect(resolveColorMode('light', false)).toBe('light');
    expect(resolveColorMode('dark', false)).toBe('dark');
    expect(resolveColorMode('dark', true)).toBe('dark');
    expect(resolveColorMode('system', true)).toBe('dark');
    expect(resolveColorMode('system', false)).toBe('light');
  });

  it('cycles deterministically through light -> dark -> system -> light', () => {
    expect(getNextColorMode('light')).toBe('dark');
    expect(getNextColorMode('dark')).toBe('system');
    expect(getNextColorMode('system')).toBe('light');
  });

  it('includes storage key and .dark class toggling in the pre-paint init script', () => {
    expect(COLOR_MODE_INIT_SCRIPT).toContain(COLOR_MODE_STORAGE_KEY);
    expect(COLOR_MODE_INIT_SCRIPT).toContain("classList.toggle('dark'");
    expect(COLOR_MODE_INIT_SCRIPT).toContain('prefers-color-scheme: dark');
  });
});
