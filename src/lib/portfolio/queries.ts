import { getDb, type Database } from '@/db';
import type { TenantRow } from '@/db/schema';
import { buildOgCardData, type OgCardData } from '@/lib/portfolio/og';
import {
  buildPortfolioViewModel,
  type PortfolioViewModel,
} from '@/lib/portfolio/view-model';
import { resolveTenantFromPathParam } from '@/lib/tenancy/resolver';
import { listExperiencesByTenant } from '@/server/repositories/experiences.repo';
import { listProjectsByTenant } from '@/server/repositories/projects.repo';
import { listSkillsByTenant } from '@/server/repositories/skills.repo';
import { listSocialLinksByTenant } from '@/server/repositories/social-links.repo';
import { findPublishedTenantByUsername } from '@/server/repositories/tenants.repo';

async function loadTenantPortfolioData(
  tenant: TenantRow,
  db: Database = getDb(),
): Promise<PortfolioViewModel> {
  const [projectRows, experienceRows, skillRows, socialLinkRows] =
    await Promise.all([
      listProjectsByTenant(tenant.id, db),
      listExperiencesByTenant(tenant.id, db),
      listSkillsByTenant(tenant.id, db),
      listSocialLinksByTenant(tenant.id, db),
    ]);

  return buildPortfolioViewModel({
    tenant,
    projects: projectRows,
    experiences: experienceRows,
    skills: skillRows,
    socialLinks: socialLinkRows,
  });
}

/**
 * Public portfolio loader for `/u/[username]`.
 * Strictly enforces `is_published = true` and returns `null` for drafts or unknown slugs.
 */
export async function getPublicPortfolioByUsername(
  rawUsername: string,
  db: Database = getDb(),
): Promise<PortfolioViewModel | null> {
  const resolved = resolveTenantFromPathParam(rawUsername);
  if (!resolved) {
    return null;
  }

  const tenant = await findPublishedTenantByUsername(resolved.username, db);
  if (!tenant) {
    return null;
  }

  return loadTenantPortfolioData(tenant, db);
}

/**
 * Lightweight published-only summary for dynamic OpenGraph card generation.
 * Enforces `is_published = true` and avoids unnecessary child-table queries.
 */
export async function getPublishedOgSummaryByUsername(
  rawUsername: string,
  db: Database = getDb(),
): Promise<OgCardData | null> {
  const resolved = resolveTenantFromPathParam(rawUsername);
  if (!resolved) {
    return null;
  }

  const tenant = await findPublishedTenantByUsername(resolved.username, db);
  if (!tenant) {
    return null;
  }

  return buildOgCardData(tenant);
}

/**
 * Private owner preview loader for `/dashboard/preview`.
 * Callers must pass a tenant verified via `requireOwnedTenant()`.
 */
export async function getOwnedPortfolioForPreview(
  tenant: TenantRow,
  db: Database = getDb(),
): Promise<PortfolioViewModel> {
  return loadTenantPortfolioData(tenant, db);
}
