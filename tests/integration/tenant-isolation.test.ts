import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SECTION_CONFIG, type TenantRow } from '@/db/schema';
import {
  getTenantAnalyticsSummary,
  recordAnalyticsEvent,
} from '@/server/repositories/analytics.repo';
import {
  createCertification,
  deleteCertification,
  listCertificationsByTenant,
  reorderCertification,
  updateCertification,
  type CertificationMutationInput,
} from '@/server/repositories/certifications.repo';
import {
  createEducation,
  deleteEducation,
  listEducationsByTenant,
  reorderEducation,
  updateEducation,
  type EducationMutationInput,
} from '@/server/repositories/educations.repo';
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
  checkSectionItemLimit,
  SECTION_ITEM_LIMITS,
} from '@/server/repositories/section-limits';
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
  getTenantOverviewCounts,
  setTenantPublishState,
  updateTenantAccentColor,
  updateTenantAvatarUrl,
  updateTenantProfile,
  updateTenantResumeUrl,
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
  highlights: ['Built multi-tenant engine', 'Cut build times by 40%'],
};

const EDUCATION_INPUT: EducationMutationInput = {
  institution: 'State University',
  degree: 'B.S. Computer Science',
  fieldOfStudy: 'Systems',
  location: 'Remote',
  institutionUrl: null,
  startDate: '2020-09-01',
  endDate: '2024-06-01',
  isCurrent: false,
  gpaOrHonors: '3.9 GPA',
  description: '',
};

const CERTIFICATION_INPUT: CertificationMutationInput = {
  name: 'AWS Solutions Architect',
  issuer: 'Amazon Web Services',
  issueDate: '2025-02-01',
  expirationDate: null,
  credentialId: 'AWS-123',
  credentialUrl: 'https://credly.com/badges/123',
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
    expect(first?.highlights).toEqual([
      'Built multi-tenant engine',
      'Cut build times by 40%',
    ]);
  });

  it('Tenant B cannot mutate Tenant A educations', async () => {
    const db = getTestDb();
    const eduA = await createEducation(tenantA.id, EDUCATION_INPUT, db);
    await createEducation(
      tenantA.id,
      { ...EDUCATION_INPUT, institution: 'Second College' },
      db,
    );

    expect(await listEducationsByTenant(tenantB.id, db)).toHaveLength(0);
    expect(
      await updateEducation(
        tenantB.id,
        eduA.id,
        { ...EDUCATION_INPUT, institution: 'Hijacked' },
        db,
      ),
    ).toBeNull();
    expect(await reorderEducation(tenantB.id, eduA.id, 'down', db)).toBe(false);
    expect(await deleteEducation(tenantB.id, eduA.id, db)).toBe(false);

    const [first] = await listEducationsByTenant(tenantA.id, db);
    expect(first?.id).toBe(eduA.id);
    expect(first?.institution).toBe('State University');
  });

  it('Tenant B cannot mutate Tenant A certifications', async () => {
    const db = getTestDb();
    const certA = await createCertification(tenantA.id, CERTIFICATION_INPUT, db);
    await createCertification(
      tenantA.id,
      { ...CERTIFICATION_INPUT, name: 'CKA' },
      db,
    );

    expect(await listCertificationsByTenant(tenantB.id, db)).toHaveLength(0);
    expect(
      await updateCertification(
        tenantB.id,
        certA.id,
        { ...CERTIFICATION_INPUT, name: 'Hijacked' },
        db,
      ),
    ).toBeNull();
    expect(await reorderCertification(tenantB.id, certA.id, 'down', db)).toBe(
      false,
    );
    expect(await deleteCertification(tenantB.id, certA.id, db)).toBe(false);

    const [first] = await listCertificationsByTenant(tenantA.id, db);
    expect(first?.id).toBe(certA.id);
    expect(first?.name).toBe('AWS Solutions Architect');
  });

  it('Tenant B cannot mutate Tenant A skills', async () => {
    const db = getTestDb();
    const skillA = await createSkill(
      tenantA.id,
      { name: 'TypeScript', category: 'Languages' },
      db,
    );
    await createSkill(
      tenantA.id,
      { name: 'Go', category: 'Languages' },
      db,
    );

    expect(await listSkillsByTenant(tenantB.id, db)).toHaveLength(0);
    expect(
      await updateSkill(
        tenantB.id,
        skillA.id,
        { name: 'Hijacked', category: 'X' },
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
      { name: 'TypeScript', category: 'Languages' },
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
    expect(
      await updateTenantResumeUrl(tenantA.id, USER_B_ID, 'https://evil.example/cv.pdf', db),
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
    const profiled = await updateTenantProfile(
      tenantA.id,
      USER_A_ID,
      {
        displayName: 'Alice Updated',
        headline: 'Staff Engineer',
        bio: '',
        location: 'Remote',
        resumeUrl: null,
        contactEmail: null,
        availabilityStatus: 'open_to_work',
        availabilityNote: 'Remote · Senior roles',
      },
      db,
    );

    expect(themed?.themeKey).toBe('bento');
    expect(accented?.accentColor).toBe('#7c3aed');
    expect(profiled?.availabilityStatus).toBe('open_to_work');
    expect(profiled?.availabilityNote).toBe('Remote · Senior roles');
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
      { ...base, tenantId: tenantA.id, eventType: 'project_click', referrerHost: 'github.com' },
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
      projectClicks: 1,
      resumeClicks: 1,
      totalClicks: 2,
      recentPageViews: 2,
      recentClicks: 2,
      topReferrers: [{ host: 'github.com', count: 2 }],
    });

    const summaryB = await getTenantAnalyticsSummary(tenantB.id, 30, db);
    expect(summaryB.pageViews).toBe(1);
    expect(summaryB.topReferrers).toEqual([{ host: 'evil.example', count: 1 }]);
  });

  it('returns accurate tenant-isolated overview counts in a single query', async () => {
    const db = getTestDb();
    const p1 = await createProject(tenantA.id, PROJECT_INPUT, db);
    const p2 = await createProject(
      tenantA.id,
      { ...PROJECT_INPUT, title: 'Second' },
      db,
    );
    await createExperience(tenantA.id, EXPERIENCE_INPUT, db);
    await createEducation(tenantA.id, EDUCATION_INPUT, db);
    await createCertification(tenantA.id, CERTIFICATION_INPUT, db);
    await createSkill(tenantA.id, { name: 'Rust', category: 'Languages' }, db);
    await createSocialLink(
      tenantA.id,
      { platform: 'github', label: 'GitHub', url: 'https://github.com/alice' },
      db,
    );

    // Reordering Tenant A's two projects preserves order integrity while skipping unchanged rows
    expect(await reorderProject(tenantA.id, p2.id, 'up', db)).toBe(true);
    const reordered = await listProjectsByTenant(tenantA.id, db);
    expect(reordered.map((row) => row.id)).toEqual([p2.id, p1.id]);

    expect(await getTenantOverviewCounts(tenantA.id, db)).toEqual({
      projects: 2,
      experiences: 1,
      educations: 1,
      certifications: 1,
      skills: 1,
      socialLinks: 1,
    });

    expect(await getTenantOverviewCounts(tenantB.id, db)).toEqual({
      projects: 0,
      experiences: 0,
      educations: 0,
      certifications: 0,
      skills: 0,
      socialLinks: 0,
    });
  });

  it('enforces per-tenant section item limits independently per tenant', async () => {
    const db = getTestDb();
    await createProject(tenantA.id, PROJECT_INPUT, db);

    const allowedOne = await checkSectionItemLimit(tenantA.id, 'projects', 1, db);
    expect(allowedOne).toEqual({
      allowed: true,
      remaining: SECTION_ITEM_LIMITS.projects - 1,
    });

    const overLimit = await checkSectionItemLimit(
      tenantA.id,
      'projects',
      SECTION_ITEM_LIMITS.projects,
      db,
    );
    expect(overLimit.allowed).toBe(false);

    // Tenant B still has its full independent quota
    const tenantBFull = await checkSectionItemLimit(
      tenantB.id,
      'projects',
      SECTION_ITEM_LIMITS.projects,
      db,
    );
    expect(tenantBFull).toEqual({
      allowed: true,
      remaining: SECTION_ITEM_LIMITS.projects,
    });
  });
});
