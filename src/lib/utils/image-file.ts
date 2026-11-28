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

export type ImageBytesValidationResult =
  | {
      ok: true;
      mimeType: AllowedImageMimeType;
      extension: AllowedImageExtension;
    }
  | { ok: false; error: string };

/**
 * Inspects file header magic bytes to identify real JPEG, PNG, or WebP payloads.
 */
export function detectImageMimeFromBytes(
  bytes: Uint8Array,
): AllowedImageMimeType | null {
  if (
    bytes.byteLength >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg';
  }

  if (
    bytes.byteLength >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  if (
    bytes.byteLength >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

/**
 * Validates raw uploaded image bytes against size limits, magic-byte signatures,
 * and optional declared MIME type.
 */
export function validateImageBytes(
  bytes: Uint8Array,
  declaredMimeType?: string,
): ImageBytesValidationResult {
  if (bytes.byteLength <= 0) {
    return { ok: false, error: 'Selected file is empty.' };
  }

  if (bytes.byteLength > MAX_ASSET_BYTES) {
    return { ok: false, error: 'Image must be 2 MB or smaller.' };
  }

  const detectedMime = detectImageMimeFromBytes(bytes);
  if (!detectedMime) {
    return {
      ok: false,
      error: 'Only valid JPEG, PNG, and WebP images are supported.',
    };
  }

  const normalizedDeclared = declaredMimeType?.trim().toLowerCase();
  if (normalizedDeclared && normalizedDeclared !== detectedMime) {
    return {
      ok: false,
      error: 'File contents do not match the declared image format.',
    };
  }

  return {
    ok: true,
    mimeType: detectedMime,
    extension: MIME_TO_EXTENSION[detectedMime],
  };
}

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
