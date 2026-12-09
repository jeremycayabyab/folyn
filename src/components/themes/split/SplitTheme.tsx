import Link from 'next/link';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Printer,
  Star,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  formatAvailabilityLabel,
  formatDateRange,
  formatMonthYear,
  getInitials,
  getPrintableResumeHref,
  getVisibleSections,
  groupSkillsByCategory,
  hasPrintableResumeContent,
} from '@/components/themes/format';
import {
  SplitSectionNav,
  type SplitNavItem,
} from '@/components/themes/split/SplitSectionNav';
import type { PortfolioViewModel } from '@/lib/portfolio/view-model';

interface SplitThemeProps {
  portfolio: PortfolioViewModel;
}

const SECTION_LABELS: Record<
  PortfolioViewModel['sectionOrder'][number]['key'],
  string
> = {
  projects: 'Projects',
  experiences: 'Experience',
  educations: 'Education',
  certifications: 'Certifications',
  skills: 'Skills',
  social_links: 'Connect',
};

export function SplitTheme({ portfolio }: SplitThemeProps) {
  const {
    profile,
    projects,
    experiences,
    educations,
    certifications,
    skills,
    socialLinks,
  } = portfolio;

  const initials = getInitials(profile.displayName, portfolio.username);
  const groupedSkills = groupSkillsByCategory(skills);
  const visibleSections = getVisibleSections(portfolio);

  const navItems: SplitNavItem[] = visibleSections.map((section, index) => ({
    id: `section-${section.key}`,
    number: String(index + 1).padStart(2, '0'),
    label: SECTION_LABELS[section.key],
  }));

  const showQuickSocialLinks =
    socialLinks.length > 0 &&
    portfolio.sectionOrder.some(
      (section) => section.key === 'social_links' && section.visible,
    );

  const showPrintableResume = hasPrintableResumeContent(portfolio);
  const printableResumeHref = getPrintableResumeHref(portfolio);

  const hasSidebarActions = Boolean(
    profile.resumeUrl ||
      showPrintableResume ||
      profile.contactEmail ||
      showQuickSocialLinks,
  );

  return (
    <div
      id="top"
      className="relative min-h-screen overflow-x-clip bg-background text-foreground"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-50"
        style={{
          background:
            'radial-gradient(60% 100% at 15% 0%, color-mix(in srgb, var(--portfolio-accent) 16%, transparent), transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)] lg:gap-12">
          {/* Left sticky sidebar on desktop; compact top profile header on mobile */}
          <aside className="pt-8 pb-6 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:overflow-y-auto lg:border-r lg:py-10 lg:pr-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="space-y-5">
              <div className="flex items-center gap-4 lg:items-start">
                <div
                  className={`flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border font-mono text-lg font-semibold sm:size-20 ${
                    profile.avatarUrl
                      ? 'bg-muted text-muted-foreground'
                      : 'border-transparent text-white shadow-xs'
                  }`}
                  style={
                    profile.avatarUrl
                      ? undefined
                      : {
                          background:
                            'linear-gradient(135deg, var(--portfolio-accent), color-mix(in srgb, var(--portfolio-accent) 68%, #ffffff))',
                        }
                  }
                >
                  {profile.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Theme renders sanitized public avatar URLs
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {profile.displayName}
                  </h1>

                  {profile.headline ? (
                    <p className="text-sm font-medium text-muted-foreground sm:text-base">
                      {profile.headline}
                    </p>
                  ) : null}

                  {profile.location ? (
                    <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span>{profile.location}</span>
                    </p>
                  ) : null}

                  {profile.availabilityStatus ? (
                    <div className="pt-1">
                      <Badge
                        variant="outline"
                        className="gap-1.5 rounded-full bg-card/80 px-2.5 py-0.5 text-xs font-medium"
                      >
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: 'var(--portfolio-accent)' }}
                        />
                        <span>
                          {formatAvailabilityLabel(profile.availabilityStatus)}
                        </span>
                        {profile.availabilityNote ? (
                          <span className="font-normal text-muted-foreground">
                            · {profile.availabilityNote}
                          </span>
                        ) : null}
                      </Badge>
                    </div>
                  ) : null}
                </div>
              </div>

              {profile.bio ? (
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                  {profile.bio}
                </p>
              ) : null}

              <SplitSectionNav items={navItems} variant="desktop" />
            </div>

            <div
              className={
                hasSidebarActions
                  ? 'mt-6 space-y-4 lg:mt-8'
                  : 'hidden lg:mt-8 lg:block'
              }
            >
              {profile.resumeUrl || showPrintableResume || profile.contactEmail ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  {profile.resumeUrl ? (
                    <a
                      href={profile.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-analytics-event="resume_click"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted/70 sm:flex-initial lg:w-full"
                      style={{
                        borderColor:
                          'color-mix(in srgb, var(--portfolio-accent) 45%, var(--border))',
                      }}
                    >
                      <FileText
                        className="size-4 shrink-0"
                        style={{ color: 'var(--portfolio-accent)' }}
                      />
                      <span>Download Resume</span>
                    </a>
                  ) : null}

                  {showPrintableResume ? (
                    <Link
                      href={printableResumeHref}
                      data-analytics-event="resume_click"
                      className={
                        profile.resumeUrl
                          ? 'inline-flex flex-1 items-center justify-center gap-2 rounded-lg border bg-card px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground sm:flex-initial lg:w-full'
                          : 'inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted/70 sm:flex-initial lg:w-full'
                      }
                      style={
                        profile.resumeUrl
                          ? undefined
                          : {
                              borderColor:
                                'color-mix(in srgb, var(--portfolio-accent) 45%, var(--border))',
                            }
                      }
                    >
                      {profile.resumeUrl ? (
                        <Printer className="size-4 shrink-0" />
                      ) : (
                        <FileText
                          className="size-4 shrink-0"
                          style={{ color: 'var(--portfolio-accent)' }}
                        />
                      )}
                      <span>
                        {profile.resumeUrl ? 'Printable Resume' : 'View Resume'}
                      </span>
                    </Link>
                  ) : null}

                  {profile.contactEmail ? (
                    <a
                      href={`mailto:${profile.contactEmail}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border bg-card px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground sm:flex-initial lg:w-full"
                    >
                      <Mail className="size-4 shrink-0" />
                      <span className="truncate">{profile.contactEmail}</span>
                    </a>
                  ) : null}
                </div>
              ) : null}

              {showQuickSocialLinks ? (
                <div className="flex flex-wrap items-center gap-2">
                  {socialLinks.map((link) => {
                    const isMailto = link.url.startsWith('mailto:');
                    return (
                      <a
                        key={`sidebar-${link.id}`}
                        href={link.url}
                        target={isMailto ? undefined : '_blank'}
                        rel={isMailto ? undefined : 'noopener noreferrer'}
                        data-analytics-event="social_click"
                        data-analytics-target-id={link.id}
                        className="inline-flex items-center gap-1.5 rounded-md border bg-card/70 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
                      >
                        <span>{link.label}</span>
                        {isMailto ? (
                          <Mail className="size-3 shrink-0" />
                        ) : (
                          <ArrowUpRight className="size-3 shrink-0" />
                        )}
                      </a>
                    );
                  })}
                </div>
              ) : null}

              <p className="hidden pt-2 text-xs text-muted-foreground lg:block">
                Built with{' '}
                <Link
                  href="/"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  Folyn
                </Link>
              </p>
            </div>
          </aside>

          {/* Mobile sticky horizontal section pill bar */}
          <SplitSectionNav
            items={navItems}
            variant="mobile"
            displayName={profile.displayName}
          />

          {/* Right scrollable narrative stream */}
          <main className="py-8 pb-20 lg:py-14 lg:pb-32">
            {visibleSections.length === 0 ? (
              <section className="rounded-xl border border-dashed bg-card/50 p-10 text-center text-sm text-muted-foreground">
                No portfolio sections have been added yet.
              </section>
            ) : (
              <div className="space-y-12">
                {visibleSections.map((section) => {
                  if (section.key === 'projects') {
                    return (
                      <section
                        key="projects"
                        id="section-projects"
                        className="scroll-mt-20 space-y-4 lg:scroll-mt-14"
                      >
                        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                          Projects
                        </h2>

                        <div className="space-y-4">
                          {projects.map((project) => (
                            <article
                              key={project.id}
                              className="group overflow-hidden rounded-xl border bg-card/70 transition-colors hover:border-foreground/25 hover:bg-card"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start sm:gap-5 sm:p-5">
                                {project.imageUrl ? (
                                  <div className="aspect-video w-full shrink-0 overflow-hidden border-b bg-muted sm:h-28 sm:w-44 sm:rounded-lg sm:border">
                                    {/* eslint-disable-next-line @next/next/no-img-element -- Theme renders sanitized public project thumbnail URLs */}
                                    <img
                                      src={project.imageUrl}
                                      alt={`${project.title} preview`}
                                      loading="lazy"
                                      decoding="async"
                                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                    />
                                  </div>
                                ) : null}

                                <div className="min-w-0 flex-1 space-y-2.5 p-5 sm:p-0">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h3 className="text-base font-semibold tracking-tight">
                                        {project.title}
                                      </h3>
                                      {project.isFeatured ? (
                                        <Badge
                                          variant="secondary"
                                          className="gap-1 text-[11px]"
                                          style={{
                                            color: 'var(--portfolio-accent)',
                                          }}
                                        >
                                          <Star className="size-3 fill-current" />
                                          Featured
                                        </Badge>
                                      ) : null}
                                    </div>

                                    {project.liveUrl || project.repoUrl ? (
                                      <div className="flex shrink-0 items-center gap-2">
                                        {project.liveUrl ? (
                                          <a
                                            href={project.liveUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`Open live site for ${project.title}`}
                                            data-analytics-event="project_click"
                                            data-analytics-target-id={project.id}
                                            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors hover:bg-muted"
                                            style={{
                                              color: 'var(--portfolio-accent)',
                                            }}
                                          >
                                            <span>Live</span>
                                            <ExternalLink className="size-3" />
                                          </a>
                                        ) : null}
                                        {project.repoUrl ? (
                                          <a
                                            href={project.repoUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`Open source code for ${project.title}`}
                                            data-analytics-event="project_click"
                                            data-analytics-target-id={project.id}
                                            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                          >
                                            <Code2 className="size-3.5" />
                                            <span>Code</span>
                                          </a>
                                        ) : null}
                                      </div>
                                    ) : null}
                                  </div>

                                  {project.summary ? (
                                    <p className="text-sm text-foreground/90">
                                      {project.summary}
                                    </p>
                                  ) : null}

                                  {project.description ? (
                                    <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                      {project.description}
                                    </p>
                                  ) : null}

                                  {project.tags.length > 0 ? (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                      {project.tags.map((tag) => (
                                        <Badge
                                          key={tag}
                                          variant="secondary"
                                          className="text-xs font-normal"
                                        >
                                          {tag}
                                        </Badge>
                                      ))}
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            </article>
                          ))}
                        </div>
                      </section>
                    );
                  }

                  if (section.key === 'experiences') {
                    return (
                      <section
                        key="experiences"
                        id="section-experiences"
                        className="scroll-mt-20 space-y-4 lg:scroll-mt-14"
                      >
                        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                          Experience
                        </h2>

                        <div className="space-y-4">
                          {experiences.map((exp) => (
                            <article
                              key={exp.id}
                              className="space-y-2.5 rounded-xl border bg-card/70 p-5 transition-colors hover:border-foreground/25 hover:bg-card"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="text-base font-semibold tracking-tight">
                                  {exp.role}{' '}
                                  <span className="font-normal text-muted-foreground">
                                    at
                                  </span>{' '}
                                  {exp.companyUrl ? (
                                    <a
                                      href={exp.companyUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline decoration-border underline-offset-4 transition-colors hover:decoration-current"
                                      style={{
                                        color: 'var(--portfolio-accent)',
                                      }}
                                    >
                                      {exp.company}
                                    </a>
                                  ) : (
                                    exp.company
                                  )}
                                </h3>

                                <span className="font-mono text-xs text-muted-foreground">
                                  {formatDateRange(
                                    exp.startDate,
                                    exp.endDate,
                                    exp.isCurrent,
                                  )}
                                </span>
                              </div>

                              {exp.location ? (
                                <p className="text-xs text-muted-foreground">
                                  {exp.location}
                                </p>
                              ) : null}

                              {exp.description ? (
                                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                  {exp.description}
                                </p>
                              ) : null}

                              {exp.highlights.length > 0 ? (
                                <ul className="list-disc space-y-1.5 pl-4 text-sm text-muted-foreground">
                                  {exp.highlights.map((bullet, idx) => (
                                    <li key={`${exp.id}-highlight-${idx}`}>
                                      {bullet}
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                            </article>
                          ))}
                        </div>
                      </section>
                    );
                  }

                  if (section.key === 'educations') {
                    return (
                      <section
                        key="educations"
                        id="section-educations"
                        className="scroll-mt-20 space-y-4 lg:scroll-mt-14"
                      >
                        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                          Education
                        </h2>

                        <div className="space-y-4">
                          {educations.map((edu) => (
                            <article
                              key={edu.id}
                              className="space-y-2 rounded-xl border bg-card/70 p-5 transition-colors hover:border-foreground/25 hover:bg-card"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="text-base font-semibold tracking-tight">
                                  {edu.degree}
                                  {edu.fieldOfStudy ? (
                                    <span className="font-normal text-muted-foreground">
                                      {' '}
                                      in {edu.fieldOfStudy}
                                    </span>
                                  ) : null}{' '}
                                  <span className="font-normal text-muted-foreground">
                                    ·
                                  </span>{' '}
                                  {edu.institutionUrl ? (
                                    <a
                                      href={edu.institutionUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline decoration-border underline-offset-4 transition-colors hover:decoration-current"
                                      style={{
                                        color: 'var(--portfolio-accent)',
                                      }}
                                    >
                                      {edu.institution}
                                    </a>
                                  ) : (
                                    edu.institution
                                  )}
                                </h3>

                                <span className="font-mono text-xs text-muted-foreground">
                                  {formatDateRange(
                                    edu.startDate,
                                    edu.endDate,
                                    edu.isCurrent,
                                  )}
                                </span>
                              </div>

                              {edu.location || edu.gpaOrHonors ? (
                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                  {edu.location ? (
                                    <span>{edu.location}</span>
                                  ) : null}
                                  {edu.gpaOrHonors ? (
                                    <Badge variant="outline" className="text-xs">
                                      {edu.gpaOrHonors}
                                    </Badge>
                                  ) : null}
                                </div>
                              ) : null}

                              {edu.description ? (
                                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                  {edu.description}
                                </p>
                              ) : null}
                            </article>
                          ))}
                        </div>
                      </section>
                    );
                  }

                  if (section.key === 'certifications') {
                    return (
                      <section
                        key="certifications"
                        id="section-certifications"
                        className="scroll-mt-20 space-y-4 lg:scroll-mt-14"
                      >
                        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                          Certifications
                        </h2>

                        <div
                          className={
                            certifications.length === 1
                              ? 'grid gap-4'
                              : 'grid gap-4 sm:grid-cols-2'
                          }
                        >
                          {certifications.map((cert) => (
                            <article
                              key={cert.id}
                              className="flex flex-col justify-between gap-3 rounded-xl border bg-card/70 p-5 transition-colors hover:border-foreground/25 hover:bg-card"
                            >
                              <div className="space-y-1">
                                <h3 className="text-sm font-semibold tracking-tight">
                                  {cert.name}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                  {cert.issuer} ·{' '}
                                  {formatMonthYear(cert.issueDate)}
                                  {cert.expirationDate
                                    ? ` – ${formatMonthYear(cert.expirationDate)}`
                                    : ''}
                                </p>
                                {cert.credentialId ? (
                                  <p className="font-mono text-[11px] text-muted-foreground">
                                    ID: {cert.credentialId}
                                  </p>
                                ) : null}
                              </div>

                              {cert.credentialUrl ? (
                                <a
                                  href={cert.credentialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex w-fit items-center gap-1 text-xs font-medium underline underline-offset-4"
                                  style={{ color: 'var(--portfolio-accent)' }}
                                >
                                  <span>View credential</span>
                                  <ExternalLink className="size-3" />
                                </a>
                              ) : null}
                            </article>
                          ))}
                        </div>
                      </section>
                    );
                  }

                  if (section.key === 'skills') {
                    return (
                      <section
                        key="skills"
                        id="section-skills"
                        className="scroll-mt-20 space-y-4 lg:scroll-mt-14"
                      >
                        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                          Skills
                        </h2>

                        <div
                          className={
                            groupedSkills.length === 1
                              ? 'grid gap-4'
                              : 'grid gap-4 sm:grid-cols-2'
                          }
                        >
                          {groupedSkills.map(([category, items]) => (
                            <div
                              key={category}
                              className="space-y-3 rounded-xl border bg-card/70 p-5"
                            >
                              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                {category}
                              </h3>
                              <div className="flex flex-wrap gap-1.5">
                                {items.map((skill) => (
                                  <Badge
                                    key={skill.id}
                                    variant="secondary"
                                    className="text-xs font-normal"
                                  >
                                    {skill.name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    );
                  }

                  if (section.key === 'social_links') {
                    return (
                      <section
                        key="social_links"
                        id="section-social_links"
                        className="scroll-mt-20 space-y-4 lg:scroll-mt-14"
                      >
                        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                          Connect
                        </h2>

                        <div
                          className={
                            socialLinks.length === 1
                              ? 'grid gap-3'
                              : 'grid gap-3 sm:grid-cols-2'
                          }
                        >
                          {socialLinks.map((link) => {
                            const isMailto = link.url.startsWith('mailto:');
                            return (
                              <a
                                key={link.id}
                                href={link.url}
                                target={isMailto ? undefined : '_blank'}
                                rel={
                                  isMailto ? undefined : 'noopener noreferrer'
                                }
                                data-analytics-event="social_click"
                                data-analytics-target-id={link.id}
                                className="flex items-center justify-between rounded-xl border bg-card/70 px-4 py-3 text-sm transition-colors hover:border-foreground/25 hover:bg-card"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-foreground">
                                    {link.label}
                                  </p>
                                  <p className="text-xs text-muted-foreground capitalize">
                                    {link.platform}
                                  </p>
                                </div>
                                {isMailto ? (
                                  <Mail className="size-4 shrink-0 text-muted-foreground" />
                                ) : (
                                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
                                )}
                              </a>
                            );
                          })}
                        </div>
                      </section>
                    );
                  }

                  return null;
                })}
              </div>
            )}

            <footer className="mt-14 border-t pt-6 text-center text-xs text-muted-foreground lg:hidden">
              Built with{' '}
              <Link
                href="/"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Folyn
              </Link>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
