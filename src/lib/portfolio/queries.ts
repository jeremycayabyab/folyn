import { cache } from 'react';
import { getDb, type Database } from '@/db';
import type { TenantRow } from '@/db/schema';
import { buildOgCardData, type OgCardData } from '@/lib/portfolio/og';
import {
  buildPortfolioViewModel,
  type PortfolioViewModel,
} from '@/lib/portfolio/view-model';
import { resolveTenantFromPathParam } from '@/lib/tenancy/resolver';
import { listCertificationsByTenant } from '@/server/repositories/certifications.repo';
import { listEducationsByTenant } from '@/server/repositories/educations.repo';
import { listExperiencesByTenant } from '@/server/repositories/experiences.repo';
import { listProjectsByTenant } from '@/server/repositories/projects.repo';
import { listSkillsByTenant } from '@/server/repositories/skills.repo';
import { listSocialLinksByTenant } from '@/server/repositories/social-links.repo';
import { findPublishedTenantByUsername } from '@/server/repositories/tenants.repo';

async function loadTenantPortfolioData(
  tenant: TenantRow,
  db: Database = getDb(),
): Promise<PortfolioViewModel> {
  const [
    projectRows,
    experienceRows,
    educationRows,
    certificationRows,
    skillRows,
    socialLinkRows,
  ] = await Promise.all([
    listProjectsByTenant(tenant.id, db),
    listExperiencesByTenant(tenant.id, db),
    listEducationsByTenant(tenant.id, db),
    listCertificationsByTenant(tenant.id, db),
    listSkillsByTenant(tenant.id, db),
    listSocialLinksByTenant(tenant.id, db),
  ]);

  return buildPortfolioViewModel({
    tenant,
    projects: projectRows,
    experiences: experienceRows,
    educations: educationRows,
    certifications: certificationRows,
    skills: skillRows,
    socialLinks: socialLinkRows,
  });
}

const getCachedPublishedTenantByUsername = cache(
  async (normalizedUsername: string): Promise<TenantRow | null> =>
    findPublishedTenantByUsername(normalizedUsername),
);

/**
 * Resolves a public handle and strictly enforces `is_published = true`,
 * returning `null` for drafts, reserved slugs, or unknown handles.
 */
export async function getPublishedTenantByUsername(
  rawUsername: string,
  db?: Database,
): Promise<TenantRow | null> {
  const resolved = resolveTenantFromPathParam(rawUsername);
  if (!resolved) {
    return null;
  }

  if (db) {
    return findPublishedTenantByUsername(resolved.username, db);
  }

  return getCachedPublishedTenantByUsername(resolved.username);
}

/**
 * Loads all portfolio child sections and maps them to `PortfolioViewModel`
 * for an already-resolved tenant row.
 */
export async function loadPortfolioViewModelForTenant(
  tenant: TenantRow,
  db?: Database,
): Promise<PortfolioViewModel> {
  return loadTenantPortfolioData(tenant, db ?? getDb());
}

/**
 * Public portfolio loader for `/u/[username]`.
 * Strictly enforces `is_published = true` and returns `null` for drafts or unknown slugs.
 */
export async function getPublicPortfolioByUsername(
  rawUsername: string,
  db?: Database,
): Promise<PortfolioViewModel | null> {
  const tenant = await getPublishedTenantByUsername(rawUsername, db);
  if (!tenant) {
    return null;
  }

  return loadTenantPortfolioData(tenant, db ?? getDb());
}

/**
 * Lightweight published-only summary for dynamic OpenGraph card generation.
 * Enforces `is_published = true` and avoids unnecessary child-table queries.
 */
export async function getPublishedOgSummaryByUsername(
  rawUsername: string,
  db?: Database,
): Promise<OgCardData | null> {
  const tenant = await getPublishedTenantByUsername(rawUsername, db);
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
  db?: Database,
): Promise<PortfolioViewModel> {
  return loadTenantPortfolioData(tenant, db ?? getDb());
}
