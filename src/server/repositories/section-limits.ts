import { eq, sql } from 'drizzle-orm';
import { getDb, type Database } from '@/db';
import {
  certifications,
  educations,
  experiences,
  projects,
  skills,
  socialLinks,
} from '@/db/schema';

export const SECTION_ITEM_LIMITS = {
  projects: 50,
  experiences: 30,
  educations: 30,
  certifications: 30,
  skills: 100,
  socialLinks: 25,
} as const;

export type LimitedSectionKey = keyof typeof SECTION_ITEM_LIMITS;

const SECTION_TABLES = {
  projects,
  experiences,
  educations,
  certifications,
  skills,
  socialLinks,
} as const;

const SECTION_LABELS: Record<LimitedSectionKey, string> = {
  projects: 'projects',
  experiences: 'experiences',
  educations: 'education entries',
  certifications: 'certifications',
  skills: 'skills',
  socialLinks: 'social links',
};

export async function countTenantSectionItems(
  tenantId: string,
  section: LimitedSectionKey,
  db: Database = getDb(),
): Promise<number> {
  const table = SECTION_TABLES[section];
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(table)
    .where(eq(table.tenantId, tenantId));

  return Number(row?.count ?? 0);
}

export async function checkSectionItemLimit(
  tenantId: string,
  section: LimitedSectionKey,
  addingCount = 1,
  db: Database = getDb(),
): Promise<{ allowed: true; remaining: number } | { allowed: false; error: string }> {
  const limit = SECTION_ITEM_LIMITS[section];
  const currentCount = await countTenantSectionItems(tenantId, section, db);
  const remaining = Math.max(0, limit - currentCount);

  if (currentCount + addingCount > limit) {
    const label = SECTION_LABELS[section];
    if (remaining === 0) {
      return {
        allowed: false,
        error: `You've reached the maximum of ${limit} ${label}. Remove an existing item before adding a new one.`,
      };
    }
    return {
      allowed: false,
      error: `You can add at most ${remaining} more ${label} (maximum ${limit} total).`,
    };
  }

  return { allowed: true, remaining };
}
