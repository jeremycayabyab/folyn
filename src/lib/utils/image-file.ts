export const MAX_ASSET_BYTES = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];
export type AllowedImageExtension = 'jpg' | 'png' | 'webp';

const MIME_TO_EXTENSION: Record<AllowedImageMimeType, AllowedImageExtension> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export type ImageValidationResult =
  | { ok: true; extension: AllowedImageExtension }
  | { ok: false; error: string };

/**
 * Pure image validation shared across Client Components and server storage uploads.
 * Enforces <= 2 MB and raster-only MIME types (JPEG, PNG, WebP).
 */
export function validateImageFile(file: {
  size: number;
  type: string;
}): ImageValidationResult {
  if (file.size <= 0) {
    return { ok: false, error: 'Selected file is empty.' };
  }

  if (file.size > MAX_ASSET_BYTES) {
    return { ok: false, error: 'Image must be 2 MB or smaller.' };
  }

  const normalizedType = file.type.trim().toLowerCase();
  if (!(normalizedType in MIME_TO_EXTENSION)) {
    return {
      ok: false,
      error: 'Only JPEG, PNG, and WebP images are supported.',
    };
  }

  return {
    ok: true,
    extension: MIME_TO_EXTENSION[normalizedType as AllowedImageMimeType],
  };
}
