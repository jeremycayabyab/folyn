import { z } from 'zod';
import { sanitizeUrl } from '@/lib/utils/url';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates strict calendar `YYYY-MM-DD` strings (e.g., rejects `2025-02-31`).
 */
export function isValidIsoDate(raw: string): boolean {
  if (!ISO_DATE_REGEX.test(raw)) {
    return false;
  }

  const parts = raw.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

/**
 * Reusable Zod schema for optional `YYYY-MM-DD` dates, normalizing blank strings to `null`.
 */
export const optionalIsoDateSchema = z
  .string()
  .trim()
  .transform((val) => (val === '' ? null : val))
  .refine((val) => val === null || isValidIsoDate(val), {
    message: 'Enter a valid date (YYYY-MM-DD).',
  });

/**
 * Reusable Zod schema for optional `http://` / `https://` URLs.
 * Normalizes blank strings to `null` and rejects unsafe schemes (`javascript:`, `data:`).
 */
export const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(2048, 'URL must be 2048 characters or fewer.')
  .transform((val) => (val === '' ? null : val))
  .refine((val) => val === null || sanitizeUrl(val) !== null, {
    message: 'Enter a valid http:// or https:// URL.',
  })
  .transform((val) => (val === null ? null : sanitizeUrl(val)));
