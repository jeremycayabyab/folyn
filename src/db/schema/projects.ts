import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { tenants } from './tenants';

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 120 }).notNull(),
    slug: varchar('slug', { length: 120 }).notNull(),
    summary: varchar('summary', { length: 280 }).notNull().default(''),
    description: text('description').notNull().default(''),
    repoUrl: text('repo_url'),
    liveUrl: text('live_url'),
    imageUrl: text('image_url'),
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    isFeatured: boolean('is_featured').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    githubRepoId: bigint('github_repo_id', { mode: 'number' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_projects_tenant_sort').on(table.tenantId, table.sortOrder),
    uniqueIndex('uq_projects_tenant_slug').on(table.tenantId, table.slug),
    uniqueIndex('uq_projects_tenant_github_repo')
      .on(table.tenantId, table.githubRepoId)
      .where(sql`${table.githubRepoId} IS NOT NULL`),
  ],
);

export type ProjectRow = typeof projects.$inferSelect;
export type NewProjectRow = typeof projects.$inferInsert;
