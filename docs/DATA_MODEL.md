# Data Model — Multi-Tenant Portfolio Engine (Developers & Builders)

## 1. Entity Relationship Diagram

Every content table is strictly scoped to a parent tenant via `tenant_id` (`ON DELETE CASCADE`) and indexed with `tenant_id` as the leading column.

```mermaid
erDiagram
    tenants ||--o{ projects : "owns (cascade)"
    tenants ||--o{ experiences : "owns (cascade)"
    tenants ||--o{ skills : "owns (cascade)"
    tenants ||--o{ social_links : "owns (cascade)"
    tenants ||--o{ analytics_events : "tracks (cascade)"

    tenants {
        uuid id PK
        uuid user_id UK "links 1:1 to auth.users.id"
        varchar username UK "3-30 chars, lowercase slug"
        varchar display_name
        varchar headline
        text bio
        varchar location
        text avatar_url
        text resume_url
        varchar contact_email
        varchar theme_key "minimal | bento"
        varchar accent_color "#2563eb"
        jsonb section_config "order & visibility"
        boolean is_published "default false"
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
    }

    projects {
        uuid id PK
        uuid tenant_id FK
        varchar title
        varchar slug "unique per tenant"
        varchar summary
        text description
        text repo_url
        text live_url
        text image_url
        text_array tags "tech stack / tools / tags"
        boolean is_featured
        integer sort_order
        bigint github_repo_id "nullable, dedupes Phase 2 imports"
        timestamptz created_at
        timestamptz updated_at
    }

    experiences {
        uuid id PK
        uuid tenant_id FK
        varchar company
        varchar role
        varchar location
        text company_url
        date start_date
        date end_date "nullable when is_current"
        boolean is_current
        text description
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }

    skills {
        uuid id PK
        uuid tenant_id FK
        varchar name "unique per tenant"
        varchar category
        varchar proficiency "core | proficient | familiar"
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }

    social_links {
        uuid id PK
        uuid tenant_id FK
        varchar platform
        varchar label
        text url
        integer sort_order
        timestamptz created_at
        timestamptz updated_at
    }

    analytics_events {
        uuid id PK
        uuid tenant_id FK
        varchar event_type "page_view | project_click | social_click | resume_click"
        uuid target_id "nullable"
        text target_url "nullable"
        varchar referrer_host "hostname only, no PII"
        timestamptz created_at
    }
```

---

## 2. Table Specifications

### 2.1 `tenants` (`src/db/schema/tenants.ts`)
1:1 relationship with Supabase `auth.users.id` (`user_id` is unique for clean MVP tenancy).

| Column | Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | `NO` | `gen_random_uuid()` | Primary Key |
| `user_id` | `uuid` | `NO` | — | `UNIQUE` — Supabase `auth.users.id` |
| `username` | `varchar(30)` | `NO` | — | `UNIQUE` — lowercase URL slug |
| `display_name` | `varchar(100)` | `NO` | `''` | Public display name |
| `headline` | `varchar(160)` | `NO` | `''` | Short role title / tagline |
| `bio` | `text` | `NO` | `''` | About summary |
| `location` | `varchar(100)` | `NO` | `''` | City / remote label |
| `avatar_url` | `text` | `YES` | `null` | Supabase Storage URL or GitHub avatar |
| `resume_url` | `text` | `YES` | `null` | Validated `https://` / `http://` link |
| `contact_email` | `varchar(255)` | `YES` | `null` | Optional public contact email |
| `theme_key` | `varchar(32)` | `NO` | `'minimal'` | `'minimal' \| 'bento'` (TS union + Zod validated; avoids Postgres ENUM migrations) |
| `accent_color` | `varchar(20)` | `NO` | `'#2563eb'` | Hex color for CSS variable `--portfolio-accent` |
| `section_config` | `jsonb` | `NO` | default order | Typed `SectionConfig`: `{ order: [{ key, visible }] }` |
| `is_published` | `boolean` | `NO` | `false` | Must be `true` for public `/u/[username]` |
| `published_at` | `timestamptz` | `YES` | `null` | Timestamp of latest publish |
| `created_at` | `timestamptz` | `NO` | `now()` | Record creation time |
| `updated_at` | `timestamptz` | `NO` | `now()` | Record update time |

- **Indexes:** Unique on `user_id`, unique on `username`, composite `idx_tenants_username_published (username, is_published)`.

### 2.2 `projects` (`src/db/schema/projects.ts`)

| Column | Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | `NO` | `gen_random_uuid()` | Primary Key |
| `tenant_id` | `uuid` | `NO` | — | FK -> `tenants.id` (`ON DELETE CASCADE`) |
| `title` | `varchar(120)` | `NO` | — | Project display title |
| `slug` | `varchar(120)` | `NO` | — | Unique per tenant |
| `summary` | `varchar(280)` | `NO` | `''` | Short card blurb |
| `description` | `text` | `NO` | `''` | Detailed write-up |
| `repo_url` | `text` | `YES` | `null` | Optional source/repo URL (validated `https://` / `http://`) |
| `live_url` | `text` | `YES` | `null` | Validated `https://` / `http://` |
| `image_url` | `text` | `YES` | `null` | Thumbnail image URL |
| `tags` | `text[]` | `NO` | `'{}'::text[]` | Array of tech stack / tool / topic tags (labeled "Tech Stack / Tags" in UI) |
| `is_featured` | `boolean` | `NO` | `false` | Highlights card in Bento/Minimal layouts |
| `sort_order` | `integer` | `NO` | `0` | Display ordering |
| `github_repo_id` | `bigint` | `YES` | `null` | Dedupes Phase 2 GitHub repo imports |
| `created_at` | `timestamptz` | `NO` | `now()` | Record creation time |
| `updated_at` | `timestamptz` | `NO` | `now()` | Record update time |

- **Indexes:** `idx_projects_tenant_sort (tenant_id, sort_order)`, `uq_projects_tenant_slug (tenant_id, slug)`, partial unique `uq_projects_tenant_github_repo (tenant_id, github_repo_id) WHERE github_repo_id IS NOT NULL`.

### 2.3 `experiences` (`src/db/schema/experiences.ts`)

| Column | Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | `NO` | `gen_random_uuid()` | Primary Key |
| `tenant_id` | `uuid` | `NO` | — | FK -> `tenants.id` (`ON DELETE CASCADE`) |
| `company` | `varchar(120)` | `NO` | — | Employer or organization |
| `role` | `varchar(120)` | `NO` | — | Job title |
| `location` | `varchar(120)` | `NO` | `''` | City / remote |
| `company_url` | `text` | `YES` | `null` | Validated `https://` / `http://` |
| `start_date` | `date` | `NO` | — | Start date |
| `end_date` | `date` | `YES` | `null` | Must be `null` when `is_current = true` |
| `is_current` | `boolean` | `NO` | `false` | Current role flag |
| `description` | `text` | `NO` | `''` | Role highlights |
| `sort_order` | `integer` | `NO` | `0` | Display ordering |
| `created_at` | `timestamptz` | `NO` | `now()` | Record creation time |
| `updated_at` | `timestamptz` | `NO` | `now()` | Record update time |

- **Indexes:** `idx_experiences_tenant_sort (tenant_id, sort_order)`.

### 2.4 `skills` (`src/db/schema/skills.ts`)

| Column | Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | `NO` | `gen_random_uuid()` | Primary Key |
| `tenant_id` | `uuid` | `NO` | — | FK -> `tenants.id` (`ON DELETE CASCADE`) |
| `name` | `varchar(60)` | `NO` | — | Skill label (e.g., `TypeScript`, `Figma`) |
| `category` | `varchar(60)` | `NO` | `'General'` | Group heading (e.g., `Frontend`, `Backend`, `Design`) |
| `proficiency` | `varchar(20)` | `YES` | `null` | `'core' \| 'proficient' \| 'familiar'` |
| `sort_order` | `integer` | `NO` | `0` | Display ordering |
| `created_at` | `timestamptz` | `NO` | `now()` | Record creation time |
| `updated_at` | `timestamptz` | `NO` | `now()` | Record update time |

- **Indexes:** `idx_skills_tenant_sort (tenant_id, sort_order)`, `uq_skills_tenant_name (tenant_id, name)`.

### 2.5 `social_links` (`src/db/schema/social-links.ts`)

| Column | Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | `NO` | `gen_random_uuid()` | Primary Key |
| `tenant_id` | `uuid` | `NO` | — | FK -> `tenants.id` (`ON DELETE CASCADE`) |
| `platform` | `varchar(40)` | `NO` | — | `'github' \| 'linkedin' \| 'x' \| 'dribbble' \| 'behance' \| 'instagram' \| 'youtube' \| 'devto' \| 'website' \| 'email' \| 'custom'` |
| `label` | `varchar(80)` | `NO` | — | Link label shown in UI |
| `url` | `text` | `NO` | — | Validated `https://`, `http://`, or `mailto:` only |
| `sort_order` | `integer` | `NO` | `0` | Display ordering |
| `created_at` | `timestamptz` | `NO` | `now()` | Record creation time |
| `updated_at` | `timestamptz` | `NO` | `now()` | Record update time |

- **Indexes:** `idx_social_links_tenant_sort (tenant_id, sort_order)`.

### 2.6 `analytics_events` (`src/db/schema/analytics-events.ts`)

| Column | Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | `NO` | `gen_random_uuid()` | Primary Key |
| `tenant_id` | `uuid` | `NO` | — | FK -> `tenants.id` (`ON DELETE CASCADE`) |
| `event_type` | `varchar(32)` | `NO` | — | `'page_view' \| 'project_click' \| 'social_click' \| 'resume_click'` |
| `target_id` | `uuid` | `YES` | `null` | Optional ID of clicked project or social link |
| `target_url` | `text` | `YES` | `null` | Optional clicked destination |
| `referrer_host` | `varchar(255)` | `YES` | `null` | Hostname only — zero PII/IPs to stay compact on 500 MB free tier |
| `created_at` | `timestamptz` | `NO` | `now()` | Event timestamp |

- **Indexes:** `idx_analytics_tenant_created (tenant_id, created_at)`, `idx_analytics_tenant_type_created (tenant_id, event_type, created_at)`.

---

## 3. Reserved Slugs & Username Rules

Implemented centrally in `src/lib/tenancy/reserved-slugs.ts` and enforced in `src/lib/validation/slug.ts`:
- **Format:** `3–30` characters, lowercase alphanumeric with single internal hyphens:
  - Regex: `^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$`
  - Disallow consecutive hyphens (`--`).
- **Reserved Slugs Blocklist:**
  `admin`, `api`, `app`, `assets`, `auth`, `dashboard`, `docs`, `favicon.ico`, `health`, `help`, `login`, `logout`, `onboarding`, `preview`, `privacy`, `public`, `robots.txt`, `settings`, `signup`, `sitemap.xml`, `static`, `support`, `terms`, `u`, `www`.

---

## 4. Defense-in-Depth Supabase RLS & Storage Policies

While server-derived `requireOwnedTenant()` is the primary security boundary for Drizzle queries, we apply the following PostgreSQL RLS policies in our initial migration so direct Supabase API access cannot bypass tenant boundaries.

```sql
-- Enable RLS on all 6 tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

-- Tenants: owner full access; public read only when published
CREATE POLICY "tenants_owner_all" ON tenants
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tenants_public_read_published" ON tenants
  FOR SELECT USING (is_published = true);

-- Child content tables (projects, experiences, skills, social_links):
-- Owner CRUD via tenant ownership; public read only if parent tenant is published
CREATE POLICY "projects_owner_all" ON projects
  FOR ALL USING (
    EXISTS (SELECT 1 FROM tenants t WHERE t.id = projects.tenant_id AND t.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM tenants t WHERE t.id = projects.tenant_id AND t.user_id = auth.uid())
  );

CREATE POLICY "projects_public_read_published" ON projects
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM tenants t WHERE t.id = projects.tenant_id AND t.is_published = true)
  );
-- Repeat identical owner + public-read policies for experiences, skills, and social_links.

-- Analytics events: owner read only (ingestion happens via server endpoint for published tenants)
CREATE POLICY "analytics_owner_select" ON analytics_events
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM tenants t WHERE t.id = analytics_events.tenant_id AND t.user_id = auth.uid())
  );
```

### Storage Bucket (`portfolio-assets`) Policies
Bucket is **public** (serving direct CDN URLs via `getPublicUrl()` for `/u/[username]` images), capped at `2 MB`, and restricted to `image/jpeg`, `image/png`, `image/webp`. Because public buckets do not need a broad `SELECT` policy—and adding one would allow anonymous clients to list files across tenants—we only apply owner-scoped write/update/delete policies matching the user's `{auth.uid()}/...` folder prefix:

```sql
-- No broad SELECT policy on storage.objects (prevents cross-tenant file listing; public URLs still work).
DROP POLICY IF EXISTS "portfolio_assets_public_read" ON storage.objects;

CREATE POLICY "portfolio_assets_owner_write" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'portfolio-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "portfolio_assets_owner_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'portfolio-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "portfolio_assets_owner_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'portfolio-assets'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
```

---

## 5. Drizzle Migration Conventions

- `drizzle.config.ts` reads `src/db/schema/index.ts` and connects via `DIRECT_DATABASE_URL` (Session Pooler, port `5432`).
- Always generate SQL migrations (`pnpm db:generate`) rather than relying on `drizzle-kit push` in production.
- **Never** edit an already-applied migration file; create a new migration for schema changes.
- Append custom SQL (RLS policies, Storage policies) in a dedicated migration step so schema + RLS remain version-controlled together.
