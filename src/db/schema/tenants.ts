import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export type ThemeKey = 'minimal' | 'bento' | 'terminal' | 'split';

export type AvailabilityStatus =
  | 'open_to_work'
  | 'freelance'
  | 'collaborating';

export type PortfolioSectionKey =
  | 'projects'
  | 'experiences'
  | 'educations'
  | 'certifications'
  | 'skills'
  | 'social_links';

export interface SectionConfigItem {
  key: PortfolioSectionKey;
  visible: boolean;
}

export interface SectionConfig {
  order: SectionConfigItem[];
}

export const DEFAULT_SECTION_CONFIG: SectionConfig = {
  order: [
    { key: 'projects', visible: true },
    { key: 'experiences', visible: true },
    { key: 'educations', visible: true },
    { key: 'certifications', visible: true },
    { key: 'skills', visible: true },
    { key: 'social_links', visible: true },
  ],
};

export const tenants = pgTable(
  'tenants',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull().unique(),
    username: varchar('username', { length: 30 }).notNull().unique(),
    displayName: varchar('display_name', { length: 100 }).notNull().default(''),
    headline: varchar('headline', { length: 160 }).notNull().default(''),
    bio: text('bio').notNull().default(''),
    location: varchar('location', { length: 100 }).notNull().default(''),
    avatarUrl: text('avatar_url'),
    resumeUrl: text('resume_url'),
    contactEmail: varchar('contact_email', { length: 255 }),
    availabilityStatus: varchar('availability_status', {
      length: 32,
    }).$type<AvailabilityStatus>(),
    availabilityNote: varchar('availability_note', { length: 100 })
      .notNull()
      .default(''),
    themeKey: varchar('theme_key', { length: 32 })
      .$type<ThemeKey>()
      .notNull()
      .default('minimal'),
    accentColor: varchar('accent_color', { length: 20 })
      .notNull()
      .default('#2563eb'),
    sectionConfig: jsonb('section_config')
      .$type<SectionConfig>()
      .notNull()
      .default(DEFAULT_SECTION_CONFIG),
    isPublished: boolean('is_published').notNull().default(false),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('idx_tenants_username_published').on(
      table.username,
      table.isPublished,
    ),
  ],
);

export type TenantRow = typeof tenants.$inferSelect;
export type NewTenantRow = typeof tenants.$inferInsert;
