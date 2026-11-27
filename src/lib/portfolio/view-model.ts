import {
  DEFAULT_SECTION_CONFIG,
  type ExperienceRow,
  type PortfolioSectionKey,
  type ProjectRow,
  type SectionConfig,
  type SectionConfigItem,
  type SkillProficiency,
  type SkillRow,
  type SocialLinkRow,
  type TenantRow,
  type ThemeKey,
} from '@/db/schema';
import { resolveThemeKey } from '@/lib/portfolio/themes';
import { sanitizeUrl } from '@/lib/utils/url';

export const DEFAULT_ACCENT_COLOR = '#2563eb';
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export interface PortfolioViewModel {
  username: string;
  isPublished: boolean;
  themeKey: ThemeKey;
  accentColor: string;
  sectionOrder: SectionConfigItem[];
  profile: {
    displayName: string;
    headline: string;
    bio: string;
    location: string;
    avatarUrl: string | null;
    resumeUrl: string | null;
    contactEmail: string | null;
  };
  projects: Array<{
    id: string;
    title: string;
    slug: string;
    summary: string;
    description: string;
    repoUrl: string | null;
    liveUrl: string | null;
    imageUrl: string | null;
    tags: string[];
    isFeatured: boolean;
  }>;
  experiences: Array<{
    id: string;
    company: string;
    role: string;
    location: string;
    companyUrl: string | null;
    startDate: string;
    endDate: string | null;
    isCurrent: boolean;
    description: string;
  }>;
  skills: Array<{
    id: string;
    name: string;
    category: string;
    proficiency: SkillProficiency | null;
  }>;
  socialLinks: Array<{
    id: string;
    platform: string;
    label: string;
    url: string;
  }>;
}

/**
 * Validates `#rrggbb` hex colors before injecting into CSS variables.
 */
export function sanitizeAccentColor(raw: string | null | undefined): string {
  const trimmed = raw?.trim();
  if (trimmed && HEX_COLOR_REGEX.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  return DEFAULT_ACCENT_COLOR;
}

const VALID_SECTION_KEYS = new Set<PortfolioSectionKey>(
  DEFAULT_SECTION_CONFIG.order.map((item) => item.key),
);

/**
 * Guarantees all 4 portfolio sections appear once in deterministic order,
 * preserving valid user visibility/ordering preferences.
 */
export function normalizeSectionOrder(
  config: SectionConfig | null | undefined,
): SectionConfigItem[] {
  const seen = new Set<PortfolioSectionKey>();
  const normalized: SectionConfigItem[] = [];

  for (const item of config?.order ?? []) {
    if (!VALID_SECTION_KEYS.has(item.key) || seen.has(item.key)) {
      continue;
    }
    seen.add(item.key);
    normalized.push({
      key: item.key,
      visible: Boolean(item.visible),
    });
  }

  for (const fallbackItem of DEFAULT_SECTION_CONFIG.order) {
    if (!seen.has(fallbackItem.key)) {
      normalized.push({ ...fallbackItem });
    }
  }

  return normalized;
}

export interface BuildPortfolioViewModelInput {
  tenant: TenantRow;
  projects: ProjectRow[];
  experiences: ExperienceRow[];
  skills: SkillRow[];
  socialLinks: SocialLinkRow[];
}

/**
 * Pure mapper converting database rows into the canonical `PortfolioViewModel`
 * contract with defense-in-depth URL and color sanitization.
 */
export function buildPortfolioViewModel(
  input: BuildPortfolioViewModelInput,
): PortfolioViewModel {
  const { tenant, projects, experiences, skills, socialLinks } = input;

  return {
    username: tenant.username,
    isPublished: tenant.isPublished,
    themeKey: resolveThemeKey(tenant.themeKey),
    accentColor: sanitizeAccentColor(tenant.accentColor),
    sectionOrder: normalizeSectionOrder(tenant.sectionConfig),
    profile: {
      displayName: tenant.displayName.trim() || tenant.username,
      headline: tenant.headline,
      bio: tenant.bio,
      location: tenant.location,
      avatarUrl: tenant.avatarUrl ? sanitizeUrl(tenant.avatarUrl) : null,
      resumeUrl: tenant.resumeUrl ? sanitizeUrl(tenant.resumeUrl) : null,
      contactEmail: tenant.contactEmail?.trim() || null,
    },
    projects: projects.map((project) => ({
      id: project.id,
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      description: project.description,
      repoUrl: project.repoUrl ? sanitizeUrl(project.repoUrl) : null,
      liveUrl: project.liveUrl ? sanitizeUrl(project.liveUrl) : null,
      imageUrl: project.imageUrl ? sanitizeUrl(project.imageUrl) : null,
      tags: project.tags,
      isFeatured: project.isFeatured,
    })),
    experiences: experiences.map((exp) => ({
      id: exp.id,
      company: exp.company,
      role: exp.role,
      location: exp.location,
      companyUrl: exp.companyUrl ? sanitizeUrl(exp.companyUrl) : null,
      startDate: exp.startDate,
      endDate: exp.isCurrent ? null : exp.endDate,
      isCurrent: exp.isCurrent,
      description: exp.description,
    })),
    skills: skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
    })),
    socialLinks: socialLinks.flatMap((link) => {
      const safeUrl = sanitizeUrl(link.url, { allowMailto: true });
      if (!safeUrl) {
        return [];
      }
      return [
        {
          id: link.id,
          platform: link.platform,
          label: link.label,
          url: safeUrl,
        },
      ];
    }),
  };
}
