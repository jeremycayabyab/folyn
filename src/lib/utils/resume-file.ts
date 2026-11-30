export const MAX_RESUME_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_RESUME_MIME_TYPE = 'application/pdf' as const;

export type ResumeValidationResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * Checks the `%PDF-` file header signature (bytes `25 50 44 46 2D`).
 */
export function isPdfMagicBytes(bytes: Uint8Array): boolean {
  return (
    bytes.byteLength >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

/**
 * Pure PDF metadata validation shared across Client Components and server uploads.
 * Enforces <= 2 MB and PDF MIME type (or `.pdf` filename when browser omits MIME).
 */
export function validateResumeFile(file: {
  size: number;
  type: string;
  name?: string;
}): ResumeValidationResult {
  if (file.size <= 0) {
    return { ok: false, error: 'Selected file is empty.' };
  }

  if (file.size > MAX_RESUME_BYTES) {
    return { ok: false, error: 'Resume PDF must be 2 MB or smaller.' };
  }

  const normalizedType = file.type.trim().toLowerCase();
  const hasPdfExtension = file.name?.trim().toLowerCase().endsWith('.pdf') ?? false;

  if (normalizedType) {
    if (normalizedType !== ALLOWED_RESUME_MIME_TYPE) {
      return { ok: false, error: 'Only PDF files are supported.' };
    }
  } else if (!hasPdfExtension) {
    return { ok: false, error: 'Only PDF files are supported.' };
  }

  return { ok: true };
}

/**
 * Validates raw uploaded resume bytes against size limits, declared MIME type,
 * and the `%PDF-` magic-byte header.
 */
export function validateResumeBytes(
  bytes: Uint8Array,
  declaredMimeType?: string,
): ResumeValidationResult {
  if (bytes.byteLength <= 0) {
    return { ok: false, error: 'Selected file is empty.' };
  }

  if (bytes.byteLength > MAX_RESUME_BYTES) {
    return { ok: false, error: 'Resume PDF must be 2 MB or smaller.' };
  }

  const normalizedDeclared = declaredMimeType?.trim().toLowerCase();
  if (normalizedDeclared && normalizedDeclared !== ALLOWED_RESUME_MIME_TYPE) {
    return { ok: false, error: 'Only PDF files are supported.' };
  }

  if (!isPdfMagicBytes(bytes)) {
    return {
      ok: false,
      error: 'File contents do not match a valid PDF document.',
    };
  }

  return { ok: true };
}
