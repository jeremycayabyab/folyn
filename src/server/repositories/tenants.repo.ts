import { and, eq, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import {
  certifications,
  educations,
  experiences,
  projects,
  skills,
  socialLinks,
  tenants,
  type AvailabilityStatus,
  type SectionConfig,
  type TenantRow,
  type ThemeKey,
} from '@/db/schema';
import { normalizeUsernameSlug } from '@/lib/tenancy/reserved-slugs';

export interface TenantOverviewCounts {
  projects: number;
  experiences: number;
  educations: number;
  certifications: number;
  skills: number;
  socialLinks: number;
}

export interface CreateTenantInput {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  contactEmail?: string | null;
}

export interface PostgresUniqueViolation {
  isUnique: boolean;
  constraint?: string;
}

/**
 * Inspects a database error (or its `.cause` chain from Drizzle) for
 * PostgreSQL unique-constraint violation code `23505`.
 */
export function parsePostgresUniqueViolation(
  error: unknown,
): PostgresUniqueViolation {
  let current: unknown = error;
  for (let depth = 0; depth < 3 && current && typeof current === 'object'; depth++) {
    const record = current as Record<string, unknown>;
    if (record.code === '23505') {
      const constraintRaw = record.constraint_name ?? record.constraint;
      return {
        isUnique: true,
        constraint:
          typeof constraintRaw === 'string' ? constraintRaw : undefined,
      };
    }
    current = record.cause;
  }

  return { isUnique: false };
}

export async function findTenantByUserId(
  userId: string,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.userId, userId))
    .limit(1);

  return tenant ?? null;
}

export async function findTenantByUsername(
  username: string,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const normalized = normalizeUsernameSlug(username);
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.username, normalized))
    .limit(1);

  return tenant ?? null;
}

export async function findPublishedTenantByUsername(
  username: string,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const normalized = normalizeUsernameSlug(username);
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(
      and(eq(tenants.username, normalized), eq(tenants.isPublished, true)),
    )
    .limit(1);

  return tenant ?? null;
}

export async function createTenant(
  input: CreateTenantInput,
  db: Database = getDb(),
): Promise<TenantRow> {
  const [created] = await db
    .insert(tenants)
    .values({
      userId: input.userId,
      username: normalizeUsernameSlug(input.username),
      displayName: input.displayName,
      avatarUrl: input.avatarUrl ?? null,
      contactEmail: input.contactEmail ?? null,
      isPublished: false,
    })
    .returning();

  if (!created) {
    throw new Error('Failed to create tenant record.');
  }

  return created;
}

export interface UpdateTenantProfileInput {
  displayName: string;
  headline: string;
  bio: string;
  location: string;
  resumeUrl?: string | null;
  contactEmail: string | null;
  availabilityStatus?: AvailabilityStatus | null;
  availabilityNote?: string;
}

export async function updateTenantProfile(
  tenantId: string,
  userId: string,
  input: UpdateTenantProfileInput,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const availabilityStatus = input.availabilityStatus ?? null;
  const availabilityNote = availabilityStatus
    ? (input.availabilityNote ?? '')
    : '';

  const [updated] = await db
    .update(tenants)
    .set({
      displayName: input.displayName,
      headline: input.headline,
      bio: input.bio,
      location: input.location,
      ...(input.resumeUrl !== undefined ? { resumeUrl: input.resumeUrl } : {}),
      contactEmail: input.contactEmail,
      availabilityStatus,
      availabilityNote,
      updatedAt: new Date(),
    })
    .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function updateTenantResumeUrl(
  tenantId: string,
  userId: string,
  resumeUrl: string | null,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const [updated] = await db
    .update(tenants)
    .set({
      resumeUrl,
      updatedAt: new Date(),
    })
    .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function updateTenantAvatarUrl(
  tenantId: string,
  userId: string,
  avatarUrl: string | null,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const [updated] = await db
    .update(tenants)
    .set({
      avatarUrl,
      updatedAt: new Date(),
    })
    .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function setTenantPublishState(
  tenantId: string,
  userId: string,
  isPublished: boolean,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const now = new Date();
  const [updated] = await db
    .update(tenants)
    .set({
      isPublished,
      updatedAt: now,
      ...(isPublished ? { publishedAt: now } : {}),
    })
    .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function updateTenantTheme(
  tenantId: string,
  userId: string,
  themeKey: ThemeKey,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const [updated] = await db
    .update(tenants)
    .set({
      themeKey,
      updatedAt: new Date(),
    })
    .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function updateTenantAccentColor(
  tenantId: string,
  userId: string,
  accentColor: string,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const [updated] = await db
    .update(tenants)
    .set({
      accentColor,
      updatedAt: new Date(),
    })
    .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function updateTenantSectionConfig(
  tenantId: string,
  userId: string,
  sectionConfig: SectionConfig,
  db: Database = getDb(),
): Promise<TenantRow | null> {
  const [updated] = await db
    .update(tenants)
    .set({
      sectionConfig,
      updatedAt: new Date(),
    })
    .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)))
    .returning();

  return updated ?? null;
}

/**
 * Fetches all 6 portfolio section item counts for a tenant in a single SQL query
 * instead of loading full rows from each table.
 */
export async function getTenantOverviewCounts(
  tenantId: string,
  db: Database = getDb(),
): Promise<TenantOverviewCounts> {
  const [row] = await db
    .select({
      projects: sql<number>`(select count(*)::int from ${projects} where ${projects.tenantId} = ${tenantId}::uuid)`,
      experiences: sql<number>`(select count(*)::int from ${experiences} where ${experiences.tenantId} = ${tenantId}::uuid)`,
      educations: sql<number>`(select count(*)::int from ${educations} where ${educations.tenantId} = ${tenantId}::uuid)`,
      certifications: sql<number>`(select count(*)::int from ${certifications} where ${certifications.tenantId} = ${tenantId}::uuid)`,
      skills: sql<number>`(select count(*)::int from ${skills} where ${skills.tenantId} = ${tenantId}::uuid)`,
      socialLinks: sql<number>`(select count(*)::int from ${socialLinks} where ${socialLinks.tenantId} = ${tenantId}::uuid)`,
    })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);

  return {
    projects: Number(row?.projects ?? 0),
    experiences: Number(row?.experiences ?? 0),
    educations: Number(row?.educations ?? 0),
    certifications: Number(row?.certifications ?? 0),
    skills: Number(row?.skills ?? 0),
    socialLinks: Number(row?.socialLinks ?? 0),
  };
}
