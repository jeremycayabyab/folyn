import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/analytics/route';
import { extractAnalyticsClickData } from '@/components/portfolio/PortfolioAnalyticsTracker';
import {
  ANALYTICS_RATE_LIMIT_MAX_EVENTS,
  MAX_ANALYTICS_BODY_BYTES,
  resetAnalyticsRateLimitForTests,
} from '@/lib/analytics/guards';
import {
  analyticsEventPayloadSchema,
  extractReferrerHost,
  sanitizeAnalyticsTargetUrl,
} from '@/lib/validation/analytics';
import { recordAnalyticsEvent } from '@/server/repositories/analytics.repo';
import { findPublishedTenantByUsername } from '@/server/repositories/tenants.repo';

vi.mock('@/server/repositories/tenants.repo', () => ({
  findPublishedTenantByUsername: vi.fn(),
}));

vi.mock('@/server/repositories/analytics.repo', () => ({
  recordAnalyticsEvent: vi.fn(),
}));

afterEach(() => {
  vi.clearAllMocks();
  resetAnalyticsRateLimitForTests();
});

describe('extractReferrerHost', () => {
  it('extracts lowercase hostname and strips paths, queries, and ports', () => {
    expect(
      extractReferrerHost('https://News.YCombinator.com:443/item?id=123#top'),
    ).toBe('news.ycombinator.com');
    expect(extractReferrerHost('http://github.com/trending')).toBe('github.com');
  });

  it('drops matching selfHost referrers', () => {
    expect(
      extractReferrerHost(
        'https://folyn.vercel.app/u/slimshady',
        'folyn.vercel.app',
      ),
    ).toBeNull();
  });

  it('rejects empty, malformed, and non-http(s) referrers', () => {
    expect(extractReferrerHost('')).toBeNull();
    expect(extractReferrerHost('not a url')).toBeNull();
    expect(extractReferrerHost('javascript:alert(1)')).toBeNull();
    expect(extractReferrerHost('data:text/html,hi')).toBeNull();
  });
});

describe('analyticsEventPayloadSchema & sanitizeAnalyticsTargetUrl', () => {
  it('accepts all valid event types and rejects invalid ones', () => {
    for (const eventType of [
      'page_view',
      'project_click',
      'social_click',
      'resume_click',
    ]) {
      const parsed = analyticsEventPayloadSchema.safeParse({
        username: 'slimshady',
        eventType,
      });
      expect(parsed.success).toBe(true);
    }

    const invalidType = analyticsEventPayloadSchema.safeParse({
      username: 'slimshady',
      eventType: 'unknown_event',
    });
    expect(invalidType.success).toBe(false);

    const invalidTargetId = analyticsEventPayloadSchema.safeParse({
      username: 'slimshady',
      eventType: 'project_click',
      targetId: 'not-a-uuid',
    });
    expect(invalidTargetId.success).toBe(false);
  });

  it('sanitizes analytics target URLs and blocks javascript/data schemes', () => {
    expect(sanitizeAnalyticsTargetUrl('https://github.com/user/repo')).toBe(
      'https://github.com/user/repo',
    );
    expect(sanitizeAnalyticsTargetUrl('mailto:dev@example.com')).toBe(
      'mailto:dev@example.com',
    );
    expect(sanitizeAnalyticsTargetUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeAnalyticsTargetUrl('data:text/plain,abc')).toBeNull();
  });
});

describe('POST /api/analytics', () => {
  it('returns 400 for malformed JSON or invalid payloads', async () => {
    const badJsonReq = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      body: '{invalid-json',
    });
    const badJsonRes = await POST(badJsonReq);
    expect(badJsonRes.status).toBe(400);

    const badSchemaReq = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: '', eventType: 'page_view' }),
    });
    const badSchemaRes = await POST(badSchemaReq);
    expect(badSchemaRes.status).toBe(400);
    expect(recordAnalyticsEvent).not.toHaveBeenCalled();
  });

  it('returns 404 and records nothing for draft or unknown usernames', async () => {
    vi.mocked(findPublishedTenantByUsername).mockResolvedValueOnce(null);

    const req = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'unpublished-user',
        eventType: 'page_view',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(404);
    expect(recordAnalyticsEvent).not.toHaveBeenCalled();
  });

  it('returns 202 and records referrerHost on page_view but drops it on click events', async () => {
    const tenantId = '11111111-1111-4111-8111-111111111111';
    const projectId = '22222222-2222-4222-8222-222222222222';

    vi.mocked(findPublishedTenantByUsername).mockResolvedValue({
      id: tenantId,
      username: 'slimshady',
    } as Awaited<ReturnType<typeof findPublishedTenantByUsername>>);

    vi.mocked(recordAnalyticsEvent).mockResolvedValue({
      id: '33333333-3333-4333-8333-333333333333',
      tenantId,
      eventType: 'page_view',
      targetId: null,
      targetUrl: null,
      referrerHost: 'github.com',
      createdAt: new Date(),
    });

    const viewReq = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://folyn.vercel.app',
      },
      body: JSON.stringify({
        username: 'slimshady',
        eventType: 'page_view',
        referrer: 'https://GitHub.com/trending?since=daily',
      }),
    });

    const viewRes = await POST(viewReq);
    expect(viewRes.status).toBe(202);
    expect(recordAnalyticsEvent).toHaveBeenNthCalledWith(1, {
      tenantId,
      eventType: 'page_view',
      targetId: null,
      targetUrl: null,
      referrerHost: 'github.com',
    });

    const clickReq = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://folyn.vercel.app',
      },
      body: JSON.stringify({
        username: 'slimshady',
        eventType: 'project_click',
        targetId: projectId,
        targetUrl: 'https://example.com/demo',
        referrer: 'https://GitHub.com/trending?since=daily',
      }),
    });

    const clickRes = await POST(clickReq);
    expect(clickRes.status).toBe(202);
    expect(recordAnalyticsEvent).toHaveBeenNthCalledWith(2, {
      tenantId,
      eventType: 'project_click',
      targetId: projectId,
      targetUrl: 'https://example.com/demo',
      referrerHost: null,
    });
  });

  it('rejects cross-origin and cross-site requests with 403', async () => {
    const crossOriginReq = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example',
      },
      body: JSON.stringify({ username: 'slimshady', eventType: 'page_view' }),
    });
    const crossOriginRes = await POST(crossOriginReq);
    expect(crossOriginRes.status).toBe(403);

    const crossSiteReq = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Sec-Fetch-Site': 'cross-site',
      },
      body: JSON.stringify({ username: 'slimshady', eventType: 'page_view' }),
    });
    const crossSiteRes = await POST(crossSiteReq);
    expect(crossSiteRes.status).toBe(403);
    expect(recordAnalyticsEvent).not.toHaveBeenCalled();
  });

  it('rejects oversized payloads with 413', async () => {
    const oversizedReq = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'slimshady',
        eventType: 'page_view',
        padding: 'x'.repeat(MAX_ANALYTICS_BODY_BYTES),
      }),
    });

    const res = await POST(oversizedReq);
    expect(res.status).toBe(413);
    expect(recordAnalyticsEvent).not.toHaveBeenCalled();
  });

  it('ignores bot User-Agents with 202 and zero database calls', async () => {
    const botReq = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      },
      body: JSON.stringify({ username: 'slimshady', eventType: 'page_view' }),
    });

    const res = await POST(botReq);
    expect(res.status).toBe(202);
    expect(findPublishedTenantByUsername).not.toHaveBeenCalled();
    expect(recordAnalyticsEvent).not.toHaveBeenCalled();
  });

  it('rate-limits excessive per-tenant analytics bursts with 429', async () => {
    const tenantId = '11111111-1111-4111-8111-111111111111';
    vi.mocked(findPublishedTenantByUsername).mockResolvedValue({
      id: tenantId,
      username: 'slimshady',
    } as Awaited<ReturnType<typeof findPublishedTenantByUsername>>);
    vi.mocked(recordAnalyticsEvent).mockResolvedValue({
      id: '33333333-3333-4333-8333-333333333333',
      tenantId,
      eventType: 'page_view',
      targetId: null,
      targetUrl: null,
      referrerHost: null,
      createdAt: new Date(),
    });

    const makeReq = () =>
      new Request('https://folyn.vercel.app/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'slimshady', eventType: 'page_view' }),
      });

    for (let i = 0; i < ANALYTICS_RATE_LIMIT_MAX_EVENTS; i += 1) {
      const res = await POST(makeReq());
      expect(res.status).toBe(202);
    }

    const blockedRes = await POST(makeReq());
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get('retry-after')).toBe('60');
    expect(findPublishedTenantByUsername).toHaveBeenCalledTimes(
      ANALYTICS_RATE_LIMIT_MAX_EVENTS,
    );
    expect(recordAnalyticsEvent).toHaveBeenCalledTimes(
      ANALYTICS_RATE_LIMIT_MAX_EVENTS,
    );
  });

  it('returns 503 with no-store when database write fails', async () => {
    const tenantId = '11111111-1111-4111-8111-111111111111';
    vi.mocked(findPublishedTenantByUsername).mockResolvedValueOnce({
      id: tenantId,
      username: 'slimshady',
    } as Awaited<ReturnType<typeof findPublishedTenantByUsername>>);
    vi.mocked(recordAnalyticsEvent).mockRejectedValueOnce(
      new Error('connection reset'),
    );

    const req = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'slimshady', eventType: 'page_view' }),
    });

    const res = await POST(req);
    expect(res.status).toBe(503);
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});

describe('extractAnalyticsClickData', () => {
  it('captures resume_click on button elements (such as PrintResumeButton) as well as anchor links', () => {
    const mockButton = {
      tagName: 'BUTTON',
      getAttribute(name: string) {
        if (name === 'data-analytics-event') return 'resume_click';
        return null;
      },
      closest(selector: string) {
        return selector === '[data-analytics-event]' ? mockButton : null;
      },
    } as unknown as Element;

    expect(extractAnalyticsClickData(mockButton)).toEqual({
      eventType: 'resume_click',
      targetId: null,
      targetUrl: null,
    });

    const mockAnchor = {
      tagName: 'A',
      getAttribute(name: string) {
        if (name === 'data-analytics-event') return 'project_click';
        if (name === 'data-analytics-target-id') return 'proj-1';
        if (name === 'href') return 'https://example.com';
        return null;
      },
      closest(selector: string) {
        return selector === '[data-analytics-event]' ? mockAnchor : null;
      },
    } as unknown as Element;

    expect(extractAnalyticsClickData(mockAnchor)).toEqual({
      eventType: 'project_click',
      targetId: 'proj-1',
      targetUrl: 'https://example.com',
    });
  });
});
