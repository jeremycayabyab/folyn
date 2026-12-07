import { NextResponse } from 'next/server';
import {
  checkAnalyticsRateLimit,
  isAllowedAnalyticsOrigin,
  isLikelyBotUserAgent,
  MAX_ANALYTICS_BODY_BYTES,
} from '@/lib/analytics/guards';
import { resolveTenantFromPathParam } from '@/lib/tenancy/resolver';
import {
  analyticsEventPayloadSchema,
  extractReferrerHost,
  sanitizeAnalyticsTargetUrl,
} from '@/lib/validation/analytics';
import { recordAnalyticsEvent } from '@/server/repositories/analytics.repo';
import { findPublishedTenantByUsername } from '@/server/repositories/tenants.repo';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
} as const;

function getRequestHost(requestUrl: string): string | null {
  try {
    return new URL(requestUrl).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isAllowedAnalyticsOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Forbidden origin.' },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > MAX_ANALYTICS_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'Payload too large.' },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request body.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (new TextEncoder().encode(rawBody).byteLength > MAX_ANALYTICS_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: 'Payload too large.' },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON payload.' },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const parsed = analyticsEventPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid analytics payload.',
      },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const resolved = resolveTenantFromPathParam(parsed.data.username);
  if (!resolved) {
    return NextResponse.json(
      { ok: false, error: 'Portfolio not found.' },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  if (isLikelyBotUserAgent(request.headers.get('user-agent'))) {
    return NextResponse.json(
      { ok: true },
      { status: 202, headers: NO_STORE_HEADERS },
    );
  }

  if (!checkAnalyticsRateLimit(resolved.username)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests.' },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': '60',
        },
      },
    );
  }

  let tenant: Awaited<ReturnType<typeof findPublishedTenantByUsername>>;
  try {
    tenant = await findPublishedTenantByUsername(resolved.username);
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Analytics service temporarily unavailable.' },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  if (!tenant) {
    return NextResponse.json(
      { ok: false, error: 'Portfolio not found.' },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const { eventType, targetId, targetUrl, referrer } = parsed.data;
  const selfHost = getRequestHost(request.url);
  const referrerHost =
    eventType === 'page_view'
      ? extractReferrerHost(
          referrer ?? request.headers.get('referer'),
          selfHost,
        )
      : null;

  const normalizedTargetId =
    eventType === 'project_click' || eventType === 'social_click'
      ? (targetId ?? null)
      : null;

  const normalizedTargetUrl =
    eventType === 'page_view' ? null : sanitizeAnalyticsTargetUrl(targetUrl);

  try {
    await recordAnalyticsEvent({
      tenantId: tenant.id,
      eventType,
      targetId: normalizedTargetId,
      targetUrl: normalizedTargetUrl,
      referrerHost,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Analytics service temporarily unavailable.' },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    { ok: true },
    {
      status: 202,
      headers: NO_STORE_HEADERS,
    },
  );
}
