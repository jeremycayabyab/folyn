import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SECTION_CONFIG, type TenantRow } from '@/db/schema';
import {
  getTenantAnalyticsSummary,
  recordAnalyticsEvent,
} from '@/server/repositories/analytics.repo';
import {
  createExperience,
  deleteExperience,
  listExperiencesByTenant,
  reorderExperience,
  updateExperience,
  type ExperienceMutationInput,
} from '@/server/repositories/experiences.repo';
import {
  createProject,
  deleteProject,
  findProjectByIdForTenant,
  importGitHubProjects,
  listImportedGitHubRepoIdsByTenant,
  listProjectsByTenant,
  reorderProject,
  toggleProjectFeatured,
  updateProject,
  type ProjectMutationInput,
} from '@/server/repositories/projects.repo';
import {
  createSkill,
  deleteSkill,
  listSkillsByTenant,
  reorderSkill,
  updateSkill,
} from '@/server/repositories/skills.repo';
import {
  createSocialLink,
  deleteSocialLink,
  listSocialLinksByTenant,
  reorderSocialLink,
  updateSocialLink,
} from '@/server/repositories/social-links.repo';
import {
  findTenantByUserId,
  setTenantPublishState,
  updateTenantAccentColor,
  updateTenantAvatarUrl,
  updateTenantProfile,
  updateTenantSectionConfig,
  updateTenantTheme,
} from '@/server/repositories/tenants.repo';
import {
  getTestDb,
  resetTestDb,
  seedTwoTenants,
  setupTestDb,
  teardownTestDb,
  USER_A_ID,
  USER_B_ID,
} from './helpers/test-db';

const PROJECT_INPUT: ProjectMutationInput = {
  title: 'Folyn Engine',
  summary: 'Multi-tenant portfolio engine',
  description: '',
  repoUrl: 'https://github.com/alice/folyn',
  liveUrl: null,
  imageUrl: null,
  tags: ['nextjs'],
  isFeatured: false,
};

const EXPERIENCE_INPUT: ExperienceMutationInput = {
  company: 'Acme',
  role: 'Engineer',
  location: 'Remote',
  companyUrl: null,
  startDate: '2024-01-01',
  endDate: null,
  isCurrent: true,
  description: '',
};

let tenantA: TenantRow;
let tenantB: TenantRow;

beforeAll(async () => {
  await setupTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

beforeEach(async () => {
  await resetTestDb();
  ({ tenantA, tenantB } = await seedTwoTenants());
});

describe('Tenant isolation — projects', () => {
  it('Tenant B cannot read, update, feature, reorder, or delete Tenant A projects', async () => {
    const db = getTestDb();
    const projectA = await createProject(tenantA.id, PROJECT_INPUT, db);
    await createProject(tenantA.id, { ...PROJECT_INPUT, title: 'Second' }, db);

    expect(await listProjectsByTenant(tenantB.id, db)).toHaveLength(0);
    expect(await findProjectByIdForTenant(tenantB.id, projectA.id, db)).toBeNull();

    expect(
      await updateProject(
        tenantB.id,
        projectA.id,
        { ...PROJECT_INPUT, title: 'Hijacked' },
        db,
      ),
    ).toBeNull();
    expect(
      await toggleProjectFeatured(tenantB.id, projectA.id, true, db),
    ).toBeNull();
    expect(await reorderProject(tenantB.id, projectA.id, 'down', db)).toBe(false);
    expect(await deleteProject(tenantB.id, projectA.id, db)).toBe(false);

    const untouched = await findProjectByIdForTenant(tenantA.id, projectA.id, db);
    expect(untouched).not.toBeNull();
    expect(untouched?.title).toBe('Folyn Engine');
    expect(untouched?.isFeatured).toBe(false);
    expect(untouched?.sortOrder).toBe(0);
  });

  it('owner can mutate their own projects', async () => {
    const db = getTestDb();
    const projectA = await createProject(tenantA.id, PROJECT_INPUT, db);

    const updated = await updateProject(
      tenantA.id,
      projectA.id,
      { ...PROJECT_INPUT, title: 'Renamed' },
      db,
    );
    expect(updated?.title).toBe('Renamed');
    expect(updated?.slug).toBe('renamed');
    expect(await deleteProject(tenantA.id, projectA.id, db)).toBe(true);
  });

  it('scopes project slugs and sort order per tenant', async () => {
    const db = getTestDb();
    const a1 = await createProject(tenantA.id, PROJECT_INPUT, db);
    const b1 = await createProject(tenantB.id, PROJECT_INPUT, db);
    const a2 = await createProject(tenantA.id, PROJECT_INPUT, db);

    expect(a1.slug).toBe('folyn-engine');
    expect(b1.slug).toBe('folyn-engine');
    expect(a2.slug).toBe('folyn-engine-2');
    expect(b1.sortOrder).toBe(0);
    expect(a2.sortOrder).toBe(1);
  });

  it('scopes GitHub import duplicate detection per tenant', async () => {
    const db = getTestDb();
    const repo = {
      githubRepoId: 4242,
      title: 'shared-repo',
      summary: '',
      repoUrl: 'https://github.com/org/shared-repo',
      liveUrl: null,
      tags: [],
    };

    expect(await importGitHubProjects(tenantA.id, [repo], db)).toEqual({
      importedCount: 1,
      skippedCount: 0,
    });
    expect(await importGitHubProjects(tenantB.id, [repo], db)).toEqual({
      importedCount: 1,
      skippedCount: 0,
    });
    expect(await importGitHubProjects(tenantA.id, [repo], db)).toEqual({
      importedCount: 0,
      skippedCount: 1,
    });

    expect(await listImportedGitHubRepoIdsByTenant(tenantA.id, db)).toEqual([4242]);
    expect(await listImportedGitHubRepoIdsByTenant(tenantB.id, db)).toEqual([4242]);
  });
});

describe('Tenant isolation — experiences, skills, social links', () => {
  it('Tenant B cannot mutate Tenant A experiences', async () => {
    const db = getTestDb();
    const expA = await createExperience(tenantA.id, EXPERIENCE_INPUT, db);
    await createExperience(tenantA.id, { ...EXPERIENCE_INPUT, company: 'Beta' }, db);

    expect(await listExperiencesByTenant(tenantB.id, db)).toHaveLength(0);
    expect(
      await updateExperience(
        tenantB.id,
        expA.id,
        { ...EXPERIENCE_INPUT, company: 'Hijacked' },
        db,
      ),
    ).toBeNull();
    expect(await reorderExperience(tenantB.id, expA.id, 'down', db)).toBe(false);
    expect(await deleteExperience(tenantB.id, expA.id, db)).toBe(false);

    const [first] = await listExperiencesByTenant(tenantA.id, db);
    expect(first?.id).toBe(expA.id);
    expect(first?.company).toBe('Acme');
  });

  it('Tenant B cannot mutate Tenant A skills', async () => {
    const db = getTestDb();
    const skillA = await createSkill(
      tenantA.id,
      { name: 'TypeScript', category: 'Languages', proficiency: 'core' },
      db,
    );
    await createSkill(
      tenantA.id,
      { name: 'Go', category: 'Languages', proficiency: null },
      db,
    );

    expect(await listSkillsByTenant(tenantB.id, db)).toHaveLength(0);
    expect(
      await updateSkill(
        tenantB.id,
        skillA.id,
        { name: 'Hijacked', category: 'X', proficiency: null },
        db,
      ),
    ).toBeNull();
    expect(await reorderSkill(tenantB.id, skillA.id, 'down', db)).toBe(false);
    expect(await deleteSkill(tenantB.id, skillA.id, db)).toBe(false);

    const [first] = await listSkillsByTenant(tenantA.id, db);
    expect(first?.name).toBe('TypeScript');

    // Unique skill names are scoped per tenant, not global.
    const skillB = await createSkill(
      tenantB.id,
      { name: 'TypeScript', category: 'Languages', proficiency: null },
      db,
    );
    expect(skillB.tenantId).toBe(tenantB.id);
  });

  it('Tenant B cannot mutate Tenant A social links', async () => {
    const db = getTestDb();
    const linkA = await createSocialLink(
      tenantA.id,
      { platform: 'github', label: 'GitHub', url: 'https://github.com/alice' },
      db,
    );
    await createSocialLink(
      tenantA.id,
      { platform: 'website', label: 'Site', url: 'https://alice.dev' },
      db,
    );

    expect(await listSocialLinksByTenant(tenantB.id, db)).toHaveLength(0);
    expect(
      await updateSocialLink(
        tenantB.id,
        linkA.id,
        { platform: 'github', label: 'Hijacked', url: 'https://evil.example' },
        db,
      ),
    ).toBeNull();
    expect(await reorderSocialLink(tenantB.id, linkA.id, 'down', db)).toBe(false);
    expect(await deleteSocialLink(tenantB.id, linkA.id, db)).toBe(false);

    const [first] = await listSocialLinksByTenant(tenantA.id, db);
    expect(first?.label).toBe('GitHub');
    expect(first?.url).toBe('https://github.com/alice');
  });
});

describe('Tenant isolation — tenant record mutations require matching owner', () => {
  it('rejects every tenant mutation when userId does not own tenantId', async () => {
    const db = getTestDb();

    expect(
      await updateTenantProfile(
        tenantA.id,
        USER_B_ID,
        {
          displayName: 'Hijacked',
          headline: '',
          bio: '',
          location: '',
          resumeUrl: null,
          contactEmail: null,
        },
        db,
      ),
    ).toBeNull();
    expect(
      await updateTenantAvatarUrl(tenantA.id, USER_B_ID, 'https://evil.example/a.png', db),
    ).toBeNull();
    expect(await setTenantPublishState(tenantA.id, USER_B_ID, false, db)).toBeNull();
    expect(await updateTenantTheme(tenantA.id, USER_B_ID, 'bento', db)).toBeNull();
    expect(
      await updateTenantAccentColor(tenantA.id, USER_B_ID, '#000000', db),
    ).toBeNull();
    expect(
      await updateTenantSectionConfig(
        tenantA.id,
        USER_B_ID,
        { order: [{ key: 'projects', visible: false }] },
        db,
      ),
    ).toBeNull();

    const untouched = await findTenantByUserId(USER_A_ID, db);
    expect(untouched).toMatchObject({
      id: tenantA.id,
      displayName: 'Alice',
      avatarUrl: null,
      isPublished: true,
      themeKey: 'minimal',
      accentColor: '#2563eb',
      sectionConfig: DEFAULT_SECTION_CONFIG,
    });
  });

  it('allows the owner to mutate their own tenant record', async () => {
    const db = getTestDb();
    const themed = await updateTenantTheme(tenantA.id, USER_A_ID, 'bento', db);
    const accented = await updateTenantAccentColor(tenantA.id, USER_A_ID, '#7c3aed', db);

    expect(themed?.themeKey).toBe('bento');
    expect(accented?.accentColor).toBe('#7c3aed');
  });
});

describe('Tenant isolation — analytics', () => {
  it('summarizes only events belonging to the requested tenant', async () => {
    const db = getTestDb();
    const base = { targetId: null, targetUrl: null };

    await recordAnalyticsEvent(
      { ...base, tenantId: tenantA.id, eventType: 'page_view', referrerHost: 'github.com' },
      db,
    );
    await recordAnalyticsEvent(
      { ...base, tenantId: tenantA.id, eventType: 'page_view', referrerHost: 'github.com' },
      db,
    );
    await recordAnalyticsEvent(
      { ...base, tenantId: tenantA.id, eventType: 'resume_click', referrerHost: null },
      db,
    );
    await recordAnalyticsEvent(
      { ...base, tenantId: tenantB.id, eventType: 'page_view', referrerHost: 'evil.example' },
      db,
    );

    const summaryA = await getTenantAnalyticsSummary(tenantA.id, 30, db);
    expect(summaryA).toMatchObject({
      pageViews: 2,
      resumeClicks: 1,
      totalClicks: 1,
      recentPageViews: 2,
      recentClicks: 1,
      topReferrers: [{ host: 'github.com', count: 2 }],
    });

    const summaryB = await getTenantAnalyticsSummary(tenantB.id, 30, db);
    expect(summaryB.pageViews).toBe(1);
    expect(summaryB.topReferrers).toEqual([{ host: 'evil.example', count: 1 }]);
  });
});
