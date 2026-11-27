import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/analytics/route';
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

  it('returns 202 and records sanitized host-only analytics for published tenants', async () => {
    const tenantId = '11111111-1111-4111-8111-111111111111';
    const projectId = '22222222-2222-4222-8222-222222222222';

    vi.mocked(findPublishedTenantByUsername).mockResolvedValueOnce({
      id: tenantId,
      username: 'slimshady',
    } as Awaited<ReturnType<typeof findPublishedTenantByUsername>>);

    vi.mocked(recordAnalyticsEvent).mockResolvedValueOnce({
      id: '33333333-3333-4333-8333-333333333333',
      tenantId,
      eventType: 'project_click',
      targetId: projectId,
      targetUrl: 'https://example.com/demo',
      referrerHost: 'github.com',
      createdAt: new Date(),
    });

    const req = new Request('https://folyn.vercel.app/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'slimshady',
        eventType: 'project_click',
        targetId: projectId,
        targetUrl: 'https://example.com/demo',
        referrer: 'https://GitHub.com/trending?since=daily',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(202);
    expect(recordAnalyticsEvent).toHaveBeenCalledWith({
      tenantId,
      eventType: 'project_click',
      targetId: projectId,
      targetUrl: 'https://example.com/demo',
      referrerHost: 'github.com',
    });
  });
});
