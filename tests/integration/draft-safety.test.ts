import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TenantRow } from '@/db/schema';
import {
  getOwnedPortfolioForPreview,
  getPublicPortfolioByUsername,
  getPublishedOgSummaryByUsername,
} from '@/lib/portfolio/queries';
import { getTenantAnalyticsSummary } from '@/server/repositories/analytics.repo';
import { createProject } from '@/server/repositories/projects.repo';
import { setTenantPublishState } from '@/server/repositories/tenants.repo';
import {
  getTestDb,
  resetTestDb,
  seedTwoTenants,
  setupTestDb,
  teardownTestDb,
  USER_A_ID,
} from './helpers/test-db';

// Route `getDb()` (used by default params in queries, route handlers, and repos)
// to the in-memory PGlite database for this file.
vi.mock('@/db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db')>();
  const helpers = await import('./helpers/db-instance');
  return { ...actual, getDb: () => helpers.getTestDb() };
});

let tenantA: TenantRow; // published
let tenantB: TenantRow; // draft

beforeAll(async () => {
  await setupTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

beforeEach(async () => {
  await resetTestDb();
  ({ tenantA, tenantB } = await seedTwoTenants());
});

describe('Draft safety — public portfolio loaders', () => {
  it('returns the published portfolio with only its own content', async () => {
    await createProject(tenantA.id, {
      title: 'Alice Project',
      summary: '',
      description: '',
      repoUrl: null,
      liveUrl: null,
      imageUrl: null,
      tags: [],
      isFeatured: false,
    });
    await createProject(tenantB.id, {
      title: 'Bob Secret Draft Project',
      summary: '',
      description: '',
      repoUrl: null,
      liveUrl: null,
      imageUrl: null,
      tags: [],
      isFeatured: false,
    });

    const portfolio = await getPublicPortfolioByUsername('Alice-Dev');
    expect(portfolio?.username).toBe('alice-dev');
    expect(portfolio?.projects.map((p) => p.title)).toEqual(['Alice Project']);
  });

  it('returns null (404) for drafts, unknown, reserved, and malformed usernames', async () => {
    for (const candidate of ['bob-builder', 'nobody-here', 'admin', 'bad--slug', '']) {
      expect(await getPublicPortfolioByUsername(candidate)).toBeNull();
      expect(await getPublishedOgSummaryByUsername(candidate)).toBeNull();
    }
  });

  it('immediately hides a portfolio once it is unpublished', async () => {
    expect(await getPublicPortfolioByUsername('alice-dev')).not.toBeNull();

    await setTenantPublishState(tenantA.id, USER_A_ID, false, getTestDb());

    expect(await getPublicPortfolioByUsername('alice-dev')).toBeNull();
    expect(await getPublishedOgSummaryByUsername('alice-dev')).toBeNull();
  });

  it('still lets the owner preview their draft via the private loader', async () => {
    const preview = await getOwnedPortfolioForPreview(tenantB);
    expect(preview.username).toBe('bob-builder');
    expect(preview.isPublished).toBe(false);
  });
});

describe('Draft safety — OpenGraph image route', () => {
  it('returns 404 for draft portfolios and 200 PNG for published ones', async () => {
    const { default: OpenGraphImage } = await import(
      '@/app/u/[username]/opengraph-image'
    );

    const draftRes = await OpenGraphImage({
      params: Promise.resolve({ username: 'bob-builder' }),
    });
    expect(draftRes.status).toBe(404);

    const publishedRes = await OpenGraphImage({
      params: Promise.resolve({ username: 'alice-dev' }),
    });
    expect(publishedRes.status).toBe(200);
    expect(publishedRes.headers.get('content-type')).toMatch(/^image\/png/);
  });
});

describe('Draft safety — analytics endpoint', () => {
  async function postEvent(username: string): Promise<Response> {
    const { POST } = await import('@/app/api/analytics/route');
    return POST(
      new Request('https://folyn.vercel.app/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          eventType: 'page_view',
          referrer: 'https://news.ycombinator.com/item?id=1',
        }),
      }),
    );
  }

  it('records events for published tenants only', async () => {
    expect((await postEvent('alice-dev')).status).toBe(202);
    expect((await postEvent('bob-builder')).status).toBe(404);
    expect((await postEvent('nobody-here')).status).toBe(404);

    const summaryA = await getTenantAnalyticsSummary(tenantA.id);
    const summaryB = await getTenantAnalyticsSummary(tenantB.id);

    expect(summaryA.pageViews).toBe(1);
    expect(summaryA.topReferrers).toEqual([
      { host: 'news.ycombinator.com', count: 1 },
    ]);
    expect(summaryB.pageViews).toBe(0);
  });
});
