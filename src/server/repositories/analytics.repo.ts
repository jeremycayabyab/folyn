import { and, desc, eq, gte, isNotNull, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import {
  analyticsEvents,
  type AnalyticsEventRow,
  type AnalyticsEventType,
} from '@/db/schema';

export interface RecordAnalyticsEventInput {
  tenantId: string;
  eventType: AnalyticsEventType;
  targetId: string | null;
  targetUrl: string | null;
  referrerHost: string | null;
}

export interface TopReferrerStat {
  host: string;
  count: number;
}

export interface TenantAnalyticsSummary {
  windowDays: number;
  pageViews: number;
  projectClicks: number;
  socialClicks: number;
  resumeClicks: number;
  totalClicks: number;
  recentPageViews: number;
  recentClicks: number;
  topReferrers: TopReferrerStat[];
}

export async function recordAnalyticsEvent(
  input: RecordAnalyticsEventInput,
  db: Database = getDb(),
): Promise<AnalyticsEventRow> {
  const [inserted] = await db
    .insert(analyticsEvents)
    .values({
      tenantId: input.tenantId,
      eventType: input.eventType,
      targetId: input.targetId,
      targetUrl: input.targetUrl,
      referrerHost: input.referrerHost,
    })
    .returning();

  if (!inserted) {
    throw new Error('Failed to record analytics event.');
  }

  return inserted;
}

export async function getTenantAnalyticsSummary(
  tenantId: string,
  windowDays = 30,
  db: Database = getDb(),
): Promise<TenantAnalyticsSummary> {
  const cutoffDate = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);
  const countExpr = sql<number>`count(*)::int`;

  const [allTimeRows, recentRows, referrerRows] = await Promise.all([
    db
      .select({
        eventType: analyticsEvents.eventType,
        count: countExpr,
      })
      .from(analyticsEvents)
      .where(eq(analyticsEvents.tenantId, tenantId))
      .groupBy(analyticsEvents.eventType),
    db
      .select({
        eventType: analyticsEvents.eventType,
        count: countExpr,
      })
      .from(analyticsEvents)
      .where(
        and(
          eq(analyticsEvents.tenantId, tenantId),
          gte(analyticsEvents.createdAt, cutoffDate),
        ),
      )
      .groupBy(analyticsEvents.eventType),
    db
      .select({
        host: analyticsEvents.referrerHost,
        count: countExpr,
      })
      .from(analyticsEvents)
      .where(
        and(
          eq(analyticsEvents.tenantId, tenantId),
          eq(analyticsEvents.eventType, 'page_view'),
          isNotNull(analyticsEvents.referrerHost),
        ),
      )
      .groupBy(analyticsEvents.referrerHost)
      .orderBy(desc(countExpr))
      .limit(5),
  ]);

  let pageViews = 0;
  let projectClicks = 0;
  let socialClicks = 0;
  let resumeClicks = 0;

  for (const row of allTimeRows) {
    const count = Number(row.count) || 0;
    if (row.eventType === 'page_view') pageViews += count;
    else if (row.eventType === 'project_click') projectClicks += count;
    else if (row.eventType === 'social_click') socialClicks += count;
    else if (row.eventType === 'resume_click') resumeClicks += count;
  }

  let recentPageViews = 0;
  let recentClicks = 0;

  for (const row of recentRows) {
    const count = Number(row.count) || 0;
    if (row.eventType === 'page_view') {
      recentPageViews += count;
    } else {
      recentClicks += count;
    }
  }

  const topReferrers: TopReferrerStat[] = [];
  for (const row of referrerRows) {
    if (row.host) {
      topReferrers.push({
        host: row.host,
        count: Number(row.count) || 0,
      });
    }
  }

  return {
    windowDays,
    pageViews,
    projectClicks,
    socialClicks,
    resumeClicks,
    totalClicks: projectClicks + socialClicks + resumeClicks,
    recentPageViews,
    recentClicks,
    topReferrers,
  };
}
