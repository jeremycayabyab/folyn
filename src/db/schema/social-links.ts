import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { tenants } from './tenants';

export type SocialPlatform =
  | 'github'
  | 'linkedin'
  | 'x'
  | 'dribbble'
  | 'behance'
  | 'instagram'
  | 'youtube'
  | 'devto'
  | 'website'
  | 'email'
  | 'custom';

export const socialLinks = pgTable(
  'social_links',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    platform: varchar('platform', { length: 40 })
      .$type<SocialPlatform>()
      .notNull(),
    label: varchar('label', { length: 80 }).notNull(),
    url: text('url').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_social_links_tenant_sort').on(table.tenantId, table.sortOrder),
  ],
);

export type SocialLinkRow = typeof socialLinks.$inferSelect;
export type NewSocialLinkRow = typeof socialLinks.$inferInsert;
