import { z } from 'zod';
import { sanitizeUrl } from '@/lib/utils/url';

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
