import { NextResponse } from 'next/server';
import { resolveTenantFromPathParam } from '@/lib/tenancy/resolver';
import {
  analyticsEventPayloadSchema,
  extractReferrerHost,
  sanitizeAnalyticsTargetUrl,
} from '@/lib/validation/analytics';
import { recordAnalyticsEvent } from '@/server/repositories/analytics.repo';
import { findPublishedTenantByUsername } from '@/server/repositories/tenants.repo';

export const dynamic = 'force-dynamic';

function getRequestHost(requestUrl: string): string | null {
  try {
    return new URL(requestUrl).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON payload.' },
      { status: 400 },
    );
  }

  const parsed = analyticsEventPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? 'Invalid analytics payload.',
      },
      { status: 400 },
    );
  }

  const resolved = resolveTenantFromPathParam(parsed.data.username);
  if (!resolved) {
    return NextResponse.json(
      { ok: false, error: 'Portfolio not found.' },
      { status: 404 },
    );
  }

  const tenant = await findPublishedTenantByUsername(resolved.username);
  if (!tenant) {
    return NextResponse.json(
      { ok: false, error: 'Portfolio not found.' },
      { status: 404 },
    );
  }

  const { eventType, targetId, targetUrl, referrer } = parsed.data;
  const selfHost = getRequestHost(request.url);
  const referrerHost = extractReferrerHost(
    referrer ?? request.headers.get('referer'),
    selfHost,
  );

  const normalizedTargetId =
    eventType === 'project_click' || eventType === 'social_click'
      ? (targetId ?? null)
      : null;

  const normalizedTargetUrl =
    eventType === 'page_view' ? null : sanitizeAnalyticsTargetUrl(targetUrl);

  await recordAnalyticsEvent({
    tenantId: tenant.id,
    eventType,
    targetId: normalizedTargetId,
    targetUrl: normalizedTargetUrl,
    referrerHost,
  });

  return NextResponse.json(
    { ok: true },
    {
      status: 202,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}
