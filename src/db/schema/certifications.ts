import {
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

export const certifications = pgTable(
  'certifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 140 }).notNull(),
    issuer: varchar('issuer', { length: 120 }).notNull(),
    issueDate: date('issue_date').notNull(),
    expirationDate: date('expiration_date'),
    credentialId: varchar('credential_id', { length: 100 })
      .notNull()
      .default(''),
    credentialUrl: text('credential_url'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_certifications_tenant_sort').on(table.tenantId, table.sortOrder),
  ],
);

export type CertificationRow = typeof certifications.$inferSelect;
export type NewCertificationRow = typeof certifications.$inferInsert;
