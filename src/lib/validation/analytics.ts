import { z } from 'zod';
import type { AnalyticsEventType } from '@/db/schema';
import { sanitizeUrl } from '@/lib/utils/url';

export const ANALYTICS_EVENT_TYPES = [
  'page_view',
  'project_click',
  'social_click',
  'resume_click',
] as const satisfies readonly AnalyticsEventType[];

const MAX_REFERRER_HOST_LENGTH = 255;
const MAX_TARGET_URL_LENGTH = 512;

export function extractReferrerHost(
  rawReferrer: string | null | undefined,
  selfHost?: string | null,
): string | null {
  const trimmed = rawReferrer?.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!host) {
    return null;
  }

  const normalizedSelf = selfHost?.trim().toLowerCase();
  if (normalizedSelf && host === normalizedSelf) {
    return null;
  }

  return host.slice(0, MAX_REFERRER_HOST_LENGTH);
}

export function sanitizeAnalyticsTargetUrl(
  rawUrl: string | null | undefined,
): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return null;
  }

  const safeUrl = sanitizeUrl(trimmed, { allowMailto: true });
  if (!safeUrl) {
    return null;
  }

  return safeUrl.slice(0, MAX_TARGET_URL_LENGTH);
}

export const analyticsEventPayloadSchema = z.object({
  username: z.string().trim().min(1).max(64),
  eventType: z.enum(ANALYTICS_EVENT_TYPES),
  targetId: z.string().uuid().optional().nullable(),
  targetUrl: z.string().trim().max(MAX_TARGET_URL_LENGTH).optional().nullable(),
  referrer: z.string().trim().max(2048).optional().nullable(),
});

export type AnalyticsEventPayload = z.infer<typeof analyticsEventPayloadSchema>;
