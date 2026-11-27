export interface SanitizeUrlOptions {
  allowMailto?: boolean;
}

/**
 * Validates and normalizes user-supplied links.
 * Allows only `https://`, `http://`, and optionally `mailto:`.
 * Explicitly rejects `javascript:`, `data:`, `vbscript:`, `file:`, and malformed URLs.
 */
export function sanitizeUrl(
  raw: string,
  options: SanitizeUrlOptions = {},
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();

    if (protocol === 'http:' || protocol === 'https:') {
      return parsed.toString();
    }

    if (
      options.allowMailto &&
      protocol === 'mailto:' &&
      parsed.pathname.trim().length > 0
    ) {
      return parsed.toString();
    }

    return null;
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(raw: string): boolean {
  return sanitizeUrl(raw) !== null;
}

export function isSafeLinkUrl(raw: string): boolean {
  return sanitizeUrl(raw, { allowMailto: true }) !== null;
}
