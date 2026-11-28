'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  COLOR_MODE_STORAGE_KEY,
  parseColorMode,
  resolveColorMode,
  type ColorMode,
} from '@/lib/theme/color-mode';

type Listener = () => void;

const listeners = new Set<Listener>();
let currentMode: ColorMode | null = null;

function readStoredColorMode(): ColorMode {
  if (typeof window === 'undefined') {
    return 'system';
  }
  try {
    return parseColorMode(window.localStorage.getItem(COLOR_MODE_STORAGE_KEY));
  } catch {
    return 'system';
  }
}

function getModeSnapshot(): ColorMode {
  if (currentMode === null) {
    currentMode = readStoredColorMode();
  }
  return currentMode;
}

function getServerModeSnapshot(): ColorMode {
  return 'system';
}

function subscribeToHydration(): () => void {
  return () => {};
}

function getHydratedSnapshot(): boolean {
  return true;
}

function getServerHydratedSnapshot(): boolean {
  return false;
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function applyColorModeToDocument(mode: ColorMode): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }

  const prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = resolveColorMode(mode, prefersDark);

  document.documentElement.classList.toggle('dark', resolved === 'dark');
  document.documentElement.style.colorScheme = resolved;
}

/**
 * Updates the active color mode, persists it to `localStorage`, and syncs the
 * `.dark` class on `document.documentElement`.
 */
export function setColorMode(nextMode: ColorMode): void {
  currentMode = nextMode;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COLOR_MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage errors (e.g., private browsing quota).
    }
  }

  applyColorModeToDocument(nextMode);
  notifyListeners();
}

export interface UseColorModeResult {
  mode: ColorMode;
  isHydrated: boolean;
  setMode: (mode: ColorMode) => void;
}

/**
 * Reads and updates the app-wide color mode (`'light' | 'dark' | 'system'`)
 * without triggering synchronous `setState` in `useEffect`.
 */
export function useColorMode(): UseColorModeResult {
  const mode = useSyncExternalStore(
    subscribe,
    getModeSnapshot,
    getServerModeSnapshot,
  );
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );

  return {
    mode,
    isHydrated,
    setMode: setColorMode,
  };
}

/**
 * Keeps `document.documentElement` synchronized with OS preference changes
 * (when mode is `'system'`) and cross-tab `localStorage` updates.
 */
export function ColorModeProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  useEffect(() => {
    applyColorModeToDocument(getModeSnapshot());

    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const handleMediaChange = () => {
      if (getModeSnapshot() === 'system') {
        applyColorModeToDocument('system');
        notifyListeners();
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== COLOR_MODE_STORAGE_KEY) {
        return;
      }
      const next = parseColorMode(event.newValue);
      currentMode = next;
      applyColorModeToDocument(next);
      notifyListeners();
    };

    mediaQuery?.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorage);

    return () => {
      mediaQuery?.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return <>{children}</>;
}
