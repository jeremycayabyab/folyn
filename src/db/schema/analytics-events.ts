import {
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { tenants } from './tenants';

export type AnalyticsEventType =
  | 'page_view'
  | 'project_click'
  | 'social_click'
  | 'resume_click';

export const analyticsEvents = pgTable(
  'analytics_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    eventType: varchar('event_type', { length: 32 })
      .$type<AnalyticsEventType>()
      .notNull(),
    targetId: uuid('target_id'),
    targetUrl: text('target_url'),
    referrerHost: varchar('referrer_host', { length: 255 }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_analytics_tenant_created').on(table.tenantId, table.createdAt),
    index('idx_analytics_tenant_type_created').on(
      table.tenantId,
      table.eventType,
      table.createdAt,
    ),
  ],
);

export type AnalyticsEventRow = typeof analyticsEvents.$inferSelect;
export type NewAnalyticsEventRow = typeof analyticsEvents.$inferInsert;
