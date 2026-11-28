import { getSiteUrl } from '@/lib/env';

export const MAX_ANALYTICS_BODY_BYTES = 4096;
export const ANALYTICS_RATE_LIMIT_WINDOW_MS = 60_000;
export const ANALYTICS_RATE_LIMIT_MAX_EVENTS = 120;

const MAX_RATE_LIMIT_BUCKETS = 1000;

const BOT_USER_AGENT_TOKENS = [
  'googlebot',
  'bingbot',
  'bingpreview',
  'slurp',
  'duckduckbot',
  'baiduspider',
  'yandex',
  'applebot',
  'petalbot',
  'bytespider',
  'gptbot',
  'claudebot',
  'semrush',
  'ahrefs',
  'mj12bot',
  'facebookexternalhit',
  'linkedinbot',
  'twitterbot',
  'slackbot',
  'discordbot',
  'telegrambot',
  'whatsapp',
  'lighthouse',
  'pagespeed',
  'pingdom',
  'uptimerobot',
  'crawler',
  'spider',
  'scrapy',
  'curl/',
  'wget/',
  'python-requests',
  'go-http-client',
  'axios/',
] as const;

const BOT_WORD_BOUNDARY_PATTERN = /\bbot\b/i;

interface RateLimitBucket {
  count: number;
  windowStartMs: number;
}

const rateLimitBuckets = new Map<string, RateLimitBucket>();

/**
 * Identifies automated crawlers and CLI clients without blocking Playwright E2E browsers
 * or empty test User-Agent headers.
 */
export function isLikelyBotUserAgent(userAgent: string | null): boolean {
  const normalized = userAgent?.trim().toLowerCase();
  if (!normalized) {
    return false;
  }

  for (const token of BOT_USER_AGENT_TOKENS) {
    if (normalized.includes(token)) {
      return true;
    }
  }

  return BOT_WORD_BOUNDARY_PATTERN.test(normalized);
}

/**
 * Allows same-origin browser beacons and requests without an Origin header unless
 * `Sec-Fetch-Site` explicitly signals `cross-site`.
 */
export function isAllowedAnalyticsOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) {
    return (
      request.headers.get('sec-fetch-site')?.trim().toLowerCase() !==
      'cross-site'
    );
  }

  if (origin.trim().toLowerCase() === 'null') {
    return false;
  }

  let parsedOrigin: string;
  try {
    parsedOrigin = new URL(origin).origin;
  } catch {
    return false;
  }

  if (parsedOrigin === 'null') {
    return false;
  }

  if (parsedOrigin === getSiteUrl().origin) {
    return true;
  }

  try {
    return parsedOrigin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function pruneExpiredBuckets(nowMs: number): void {
  for (const [key, bucket] of rateLimitBuckets.entries()) {
    if (nowMs - bucket.windowStartMs >= ANALYTICS_RATE_LIMIT_WINDOW_MS) {
      rateLimitBuckets.delete(key);
    }
  }
}

/**
 * In-memory per-tenant fixed-window burst limiter (zero PII or IP storage).
 */
export function checkAnalyticsRateLimit(
  tenantId: string,
  nowMs = Date.now(),
): boolean {
  const existing = rateLimitBuckets.get(tenantId);
  if (
    !existing ||
    nowMs - existing.windowStartMs >= ANALYTICS_RATE_LIMIT_WINDOW_MS
  ) {
    if (!existing && rateLimitBuckets.size >= MAX_RATE_LIMIT_BUCKETS) {
      pruneExpiredBuckets(nowMs);
    }

    rateLimitBuckets.set(tenantId, {
      count: 1,
      windowStartMs: nowMs,
    });
    return true;
  }

  if (existing.count >= ANALYTICS_RATE_LIMIT_MAX_EVENTS) {
    return false;
  }

  existing.count += 1;
  return true;
}

export function resetAnalyticsRateLimitForTests(): void {
  rateLimitBuckets.clear();
}
