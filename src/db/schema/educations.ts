import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { tenants } from './tenants';

export const educations = pgTable(
  'educations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    institution: varchar('institution', { length: 140 }).notNull(),
    degree: varchar('degree', { length: 140 }).notNull(),
    fieldOfStudy: varchar('field_of_study', { length: 120 })
      .notNull()
      .default(''),
    location: varchar('location', { length: 120 }).notNull().default(''),
    institutionUrl: text('institution_url'),
    startDate: date('start_date').notNull(),
    endDate: date('end_date'),
    isCurrent: boolean('is_current').notNull().default(false),
    gpaOrHonors: varchar('gpa_or_honors', { length: 80 }).notNull().default(''),
    description: text('description').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_educations_tenant_sort').on(table.tenantId, table.sortOrder),
  ],
);

export type EducationRow = typeof educations.$inferSelect;
export type NewEducationRow = typeof educations.$inferInsert;
