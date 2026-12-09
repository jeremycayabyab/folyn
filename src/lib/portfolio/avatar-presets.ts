import { sanitizeUrl } from '@/lib/utils/url';

export type AvatarPresetCategory = 'characters' | 'geometric' | 'developer';

export interface AvatarPreset {
  id: string;
  label: string;
  category: AvatarPresetCategory;
  path: string;
}

export const AVATAR_PRESET_CATEGORIES: ReadonlyArray<{
  key: AvatarPresetCategory;
  label: string;
}> = [
  { key: 'characters', label: 'Characters' },
  { key: 'geometric', label: 'Geometric' },
  { key: 'developer', label: 'Developer' },
];

export const AVATAR_PRESETS: readonly AvatarPreset[] = [
  // Characters (6)
  {
    id: 'char-glasses',
    label: 'Dev Glasses',
    category: 'characters',
    path: '/avatars/char-glasses.svg',
  },
  {
    id: 'char-headphones',
    label: 'Headphones',
    category: 'characters',
    path: '/avatars/char-headphones.svg',
  },
  {
    id: 'char-cap',
    label: 'Builder Cap',
    category: 'characters',
    path: '/avatars/char-cap.svg',
  },
  {
    id: 'char-bun',
    label: 'Creative Bun',
    category: 'characters',
    path: '/avatars/char-bun.svg',
  },
  {
    id: 'char-beard',
    label: 'Architect',
    category: 'characters',
    path: '/avatars/char-beard.svg',
  },
  {
    id: 'char-bot',
    label: 'Code Bot',
    category: 'characters',
    path: '/avatars/char-bot.svg',
  },

  // Geometric (6)
  {
    id: 'geo-orb',
    label: 'Cobalt Orb',
    category: 'geometric',
    path: '/avatars/geo-orb.svg',
  },
  {
    id: 'geo-bauhaus',
    label: 'Bauhaus Arcs',
    category: 'geometric',
    path: '/avatars/geo-bauhaus.svg',
  },
  {
    id: 'geo-bento',
    label: 'Folyn Grid',
    category: 'geometric',
    path: '/avatars/geo-bento.svg',
  },
  {
    id: 'geo-prism',
    label: 'Emerald Prism',
    category: 'geometric',
    path: '/avatars/geo-prism.svg',
  },
  {
    id: 'geo-sunset',
    label: 'Amber Dusk',
    category: 'geometric',
    path: '/avatars/geo-sunset.svg',
  },
  {
    id: 'geo-rings',
    label: 'Mono Rings',
    category: 'geometric',
    path: '/avatars/geo-rings.svg',
  },

  // Developer (6)
  {
    id: 'dev-terminal',
    label: 'Prompt >_',
    category: 'developer',
    path: '/avatars/dev-terminal.svg',
  },
  {
    id: 'dev-code',
    label: 'Code Braces',
    category: 'developer',
    path: '/avatars/dev-code.svg',
  },
  {
    id: 'dev-pixel',
    label: 'Identicon Grid',
    category: 'developer',
    path: '/avatars/dev-pixel.svg',
  },
  {
    id: 'dev-nodes',
    label: 'Constellation',
    category: 'developer',
    path: '/avatars/dev-nodes.svg',
  },
  {
    id: 'dev-branch',
    label: 'Git Branch',
    category: 'developer',
    path: '/avatars/dev-branch.svg',
  },
  {
    id: 'dev-chip',
    label: 'Silicon Chip',
    category: 'developer',
    path: '/avatars/dev-chip.svg',
  },
] as const;

const PRESET_BY_ID = new Map<string, AvatarPreset>(
  AVATAR_PRESETS.map((preset) => [preset.id, preset]),
);

const ALLOWED_PRESET_PATHS = new Set<string>(
  AVATAR_PRESETS.map((preset) => preset.path),
);

export function getAvatarPresetById(id: string): AvatarPreset | null {
  return PRESET_BY_ID.get(id.trim()) ?? null;
}

export function isAvatarPresetPath(value: string): boolean {
  return ALLOWED_PRESET_PATHS.has(value.trim());
}

/**
 * Sanitizes an avatar URL: permits either one of Folyn's built-in `/avatars/*.svg`
 * preset paths or a safe `http://`/`https://` image URL.
 */
export function sanitizeAvatarUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  if (ALLOWED_PRESET_PATHS.has(trimmed)) {
    return trimmed;
  }

  return sanitizeUrl(trimmed);
}
