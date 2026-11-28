import { getTableColumns } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import {
  analyticsEvents,
  certifications,
  educations,
  experiences,
  projects,
  skills,
  socialLinks,
  tenants,
} from '@/db/schema';

describe('Drizzle 8-table multi-tenant schema', () => {
  it('defines expected core columns on tenants', () => {
    const cols = getTableColumns(tenants);
    expect(cols.id).toBeDefined();
    expect(cols.userId).toBeDefined();
    expect(cols.username).toBeDefined();
    expect(cols.themeKey).toBeDefined();
    expect(cols.accentColor).toBeDefined();
    expect(cols.sectionConfig).toBeDefined();
    expect(cols.availabilityStatus).toBeDefined();
    expect(cols.availabilityNote).toBeDefined();
    expect(cols.isPublished).toBeDefined();
  });

  it('enforces tenantId foreign-key scoping on all 7 child tables', () => {
    const childTables = [
      projects,
      experiences,
      educations,
      certifications,
      skills,
      socialLinks,
      analyticsEvents,
    ];

    for (const table of childTables) {
      const cols = getTableColumns(table);
      expect(cols.tenantId).toBeDefined();
    }

    const expCols = getTableColumns(experiences);
    expect(expCols.highlights).toBeDefined();
  });

  it('uses universal tags array on projects instead of techStack', () => {
    const cols = getTableColumns(projects) as Record<string, unknown>;
    expect(cols.tags).toBeDefined();
    expect(cols.techStack).toBeUndefined();
    expect(cols.githubRepoId).toBeDefined();
  });
});
