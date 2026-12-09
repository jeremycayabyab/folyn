import Link from 'next/link';
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
  Printer,
  Sparkles,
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
import type { PortfolioViewModel } from '@/lib/portfolio/view-model';

interface BentoThemeProps {
  portfolio: PortfolioViewModel;
}

export function BentoTheme({ portfolio }: BentoThemeProps) {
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
  const showPrintableResume = hasPrintableResumeContent(portfolio);
  const printableResumeHref = getPrintableResumeHref(portfolio);
  const visibleKeys = new Set(visibleSections.map((s) => s.key));

  const glanceStats = [
    visibleKeys.has('projects')
      ? { label: 'Projects', count: projects.length, icon: FolderGit2 }
      : null,
    visibleKeys.has('experiences')
      ? { label: 'Roles', count: experiences.length, icon: Briefcase }
      : null,
    visibleKeys.has('skills')
      ? { label: 'Skills', count: skills.length, icon: Sparkles }
      : null,
    visibleKeys.has('educations')
      ? { label: 'Education', count: educations.length, icon: GraduationCap }
      : null,
    visibleKeys.has('certifications')
      ? { label: 'Certifications', count: certifications.length, icon: Award }
      : null,
  ]
    .filter(
      (
        item,
      ): item is {
        label: string;
        count: number;
        icon: typeof FolderGit2;
      } => item !== null && item.count > 0,
    )
    .slice(0, 3);

  const hasGlanceStats = glanceStats.length > 0;

  return (
    <div className="min-h-screen bg-muted/30 text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-12">
        <header className="grid gap-4 md:grid-cols-12">
          <div
            className={`relative overflow-hidden rounded-2xl border bg-card p-6 shadow-xs sm:p-8 ${
              hasGlanceStats ? 'md:col-span-8' : 'md:col-span-12'
            }`}
          >
            <div
              className="absolute inset-x-0 top-0 h-1"
              style={{ backgroundColor: 'var(--portfolio-accent)' }}
            />

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div
                className={`flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border font-mono text-xl font-semibold ${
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

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {profile.displayName}
                  </h1>
                  <span className="font-mono text-xs text-muted-foreground">
                    @{portfolio.username}
                  </span>
                </div>

                {profile.headline ? (
                  <p className="text-sm font-medium text-foreground/90 sm:text-base">
                    {profile.headline}
                  </p>
                ) : null}

                {profile.location ? (
                  <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" />
                    <span>{profile.location}</span>
                  </p>
                ) : null}

                {profile.availabilityStatus ? (
                  <div className="pt-1">
                    <Badge variant="outline" className="gap-2 font-mono text-xs">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: 'var(--portfolio-accent)' }}
                      />
                      <span>
                        {formatAvailabilityLabel(profile.availabilityStatus)}
                      </span>
                      {profile.availabilityNote ? (
                        <span className="font-sans font-normal text-muted-foreground">
                          · {profile.availabilityNote}
                        </span>
                      ) : null}
                    </Badge>
                  </div>
                ) : null}
              </div>
            </div>

            {profile.bio ? (
              <p className="mt-5 leading-relaxed whitespace-pre-line text-sm text-muted-foreground sm:text-base">
                {profile.bio}
              </p>
            ) : null}

            {profile.resumeUrl || showPrintableResume || profile.contactEmail ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {profile.resumeUrl ? (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-analytics-event="resume_click"
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: 'var(--portfolio-accent)' }}
                  >
                    <FileText className="size-4" />
                    Resume
                  </a>
                ) : null}

                {showPrintableResume ? (
                  <Link
                    href={printableResumeHref}
                    data-analytics-event="resume_click"
                    className={
                      profile.resumeUrl
                        ? 'inline-flex items-center gap-1.5 rounded-lg border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted'
                        : 'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90'
                    }
                    style={
                      profile.resumeUrl
                        ? undefined
                        : { backgroundColor: 'var(--portfolio-accent)' }
                    }
                  >
                    {profile.resumeUrl ? (
                      <Printer className="size-4" />
                    ) : (
                      <FileText className="size-4" />
                    )}
                    {profile.resumeUrl ? 'Printable resume' : 'Resume'}
                  </Link>
                ) : null}

                {profile.contactEmail ? (
                  <a
                    href={`mailto:${profile.contactEmail}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    <Mail className="size-4" />
                    {profile.contactEmail}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          {hasGlanceStats ? (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-6 shadow-xs md:col-span-4">
              <div className="space-y-1">
                <p className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  At a Glance
                </p>
                <p className="text-sm text-muted-foreground">
                  Snapshot of published work and skills.
                </p>
              </div>

              <div
                className={`grid gap-2 md:grid-cols-1 ${
                  glanceStats.length === 1
                    ? 'grid-cols-1'
                    : glanceStats.length === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-3'
                }`}
              >
                {glanceStats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="flex items-center justify-between rounded-xl border bg-muted/40 px-3.5 py-2.5"
                    >
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Icon className="size-3.5 shrink-0" />
                        <span className="truncate">{stat.label}</span>
                      </span>
                      <span className="font-mono text-sm font-semibold">
                        {stat.count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </header>

        {visibleSections.length === 0 ? (
          <section className="rounded-2xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
            No portfolio sections have been added yet.
          </section>
        ) : (
          <div className="space-y-10">
            {visibleSections.map((section) => {
              if (section.key === 'projects') {
                return (
                  <section key="projects" className="space-y-4">
                    <h2 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Projects
                    </h2>
                    <div
                      className={
                        projects.length === 1
                          ? 'grid gap-4'
                          : 'grid gap-4 md:grid-cols-2'
                      }
                    >
                      {projects.map((project) => (
                        <article
                          key={project.id}
                          className={`flex flex-col justify-between gap-4 rounded-2xl border bg-card p-6 shadow-xs ${
                            project.isFeatured ? 'md:col-span-2' : ''
                          }`}
                        >
                          <div
                            className={`flex flex-col gap-4 ${
                              project.isFeatured && project.imageUrl
                                ? 'md:flex-row md:items-start'
                                : ''
                            }`}
                          >
                            {project.imageUrl ? (
                              <div
                                className={`overflow-hidden rounded-xl border bg-muted ${
                                  project.isFeatured
                                    ? 'h-44 w-full shrink-0 md:h-40 md:w-64'
                                    : 'h-40 w-full'
                                }`}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element -- Theme renders sanitized public project thumbnail URLs */}
                                <img
                                  src={project.imageUrl}
                                  alt={`${project.title} preview`}
                                  loading="lazy"
                                  decoding="async"
                                  className="size-full object-cover"
                                />
                              </div>
                            ) : null}

                            <div className="min-w-0 flex-1 space-y-2.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-lg font-semibold tracking-tight">
                                  {project.title}
                                </h3>
                                {project.isFeatured ? (
                                  <Badge
                                    variant="secondary"
                                    className="gap-1 font-mono text-[11px]"
                                    style={{
                                      color: 'var(--portfolio-accent)',
                                    }}
                                  >
                                    <Star className="size-3 fill-current" />
                                    Featured
                                  </Badge>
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
                            </div>
                          </div>

                          {project.tags.length > 0 ||
                          project.liveUrl ||
                          project.repoUrl ? (
                            <div className="space-y-3">
                              {project.tags.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {project.tags.map((tag) => (
                                    <Badge
                                      key={tag}
                                      variant="outline"
                                      className="font-mono text-[11px]"
                                    >
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              ) : null}

                              {project.liveUrl || project.repoUrl ? (
                                <div className="flex flex-wrap items-center gap-4 text-sm">
                                  {project.liveUrl ? (
                                    <a
                                      href={project.liveUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      data-analytics-event="project_click"
                                      data-analytics-target-id={project.id}
                                      className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
                                      style={{ color: 'var(--portfolio-accent)' }}
                                    >
                                      Live site
                                      <ExternalLink className="size-3.5" />
                                    </a>
                                  ) : null}
                                  {project.repoUrl ? (
                                    <a
                                      href={project.repoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      data-analytics-event="project_click"
                                      data-analytics-target-id={project.id}
                                      className="inline-flex items-center gap-1 text-muted-foreground underline underline-offset-4 hover:text-foreground"
                                    >
                                      Source code
                                      <ExternalLink className="size-3.5" />
                                    </a>
                                  ) : null}
                                </div>
                              ) : null}
                            </div>
                          ) : null}
                        </article>
                      ))}
                    </div>
                  </section>
                );
              }

              if (section.key === 'experiences') {
                return (
                  <section key="experiences" className="space-y-4">
                    <h2 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Experience
                    </h2>
                    <div
                      className={
                        experiences.length === 1
                          ? 'grid gap-4'
                          : 'grid gap-4 md:grid-cols-2'
                      }
                    >
                      {experiences.map((exp) => (
                        <article
                          key={exp.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-6 shadow-xs"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Badge
                                variant="secondary"
                                className="font-mono text-[11px]"
                              >
                                {formatDateRange(
                                  exp.startDate,
                                  exp.endDate,
                                  exp.isCurrent,
                                )}
                              </Badge>
                              {exp.location ? (
                                <span className="text-xs text-muted-foreground">
                                  {exp.location}
                                </span>
                              ) : null}
                            </div>

                            <h3 className="pt-1 font-semibold tracking-tight">
                              {exp.role}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {exp.companyUrl ? (
                                <a
                                  href={exp.companyUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium underline underline-offset-4"
                                  style={{ color: 'var(--portfolio-accent)' }}
                                >
                                  {exp.company}
                                </a>
                              ) : (
                                <span className="font-medium text-foreground">
                                  {exp.company}
                                </span>
                              )}
                            </p>
                          </div>

                          {exp.description ? (
                            <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                              {exp.description}
                            </p>
                          ) : null}

                          {exp.highlights.length > 0 ? (
                            <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground">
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
                  <section key="educations" className="space-y-4">
                    <h2 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Education
                    </h2>
                    <div
                      className={
                        educations.length === 1
                          ? 'grid gap-4'
                          : 'grid gap-4 md:grid-cols-2'
                      }
                    >
                      {educations.map((edu) => (
                        <article
                          key={edu.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-6 shadow-xs"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Badge
                                variant="secondary"
                                className="font-mono text-[11px]"
                              >
                                {formatDateRange(
                                  edu.startDate,
                                  edu.endDate,
                                  edu.isCurrent,
                                )}
                              </Badge>
                              {edu.gpaOrHonors ? (
                                <Badge
                                  variant="outline"
                                  className="font-mono text-[11px]"
                                >
                                  {edu.gpaOrHonors}
                                </Badge>
                              ) : null}
                            </div>

                            <h3 className="pt-1 font-semibold tracking-tight">
                              {edu.degree}
                              {edu.fieldOfStudy ? (
                                <span className="font-normal text-muted-foreground">
                                  {' '}
                                  in {edu.fieldOfStudy}
                                </span>
                              ) : null}
                            </h3>

                            <p className="text-sm text-muted-foreground">
                              {edu.institutionUrl ? (
                                <a
                                  href={edu.institutionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium underline underline-offset-4"
                                  style={{ color: 'var(--portfolio-accent)' }}
                                >
                                  {edu.institution}
                                </a>
                              ) : (
                                <span className="font-medium text-foreground">
                                  {edu.institution}
                                </span>
                              )}
                              {edu.location ? ` · ${edu.location}` : ''}
                            </p>
                          </div>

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
                  <section key="certifications" className="space-y-4">
                    <h2 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Certifications
                    </h2>
                    <div
                      className={
                        certifications.length === 1
                          ? 'grid gap-4'
                          : 'grid gap-4 md:grid-cols-2'
                      }
                    >
                      {certifications.map((cert) => (
                        <article
                          key={cert.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border bg-card p-6 shadow-xs"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Badge
                                variant="secondary"
                                className="font-mono text-[11px]"
                              >
                                Issued {formatMonthYear(cert.issueDate)}
                                {cert.expirationDate
                                  ? ` · Exp ${formatMonthYear(cert.expirationDate)}`
                                  : ''}
                              </Badge>
                              {cert.credentialId ? (
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  {cert.credentialId}
                                </span>
                              ) : null}
                            </div>

                            <h3 className="pt-1 font-semibold tracking-tight">
                              {cert.name}
                            </h3>
                            <p className="text-sm font-medium text-muted-foreground">
                              {cert.issuer}
                            </p>
                          </div>

                          {cert.credentialUrl ? (
                            <div>
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4"
                                style={{ color: 'var(--portfolio-accent)' }}
                              >
                                Verify credential
                                <ExternalLink className="size-3.5" />
                              </a>
                            </div>
                          ) : null}
                        </article>
                      ))}
                    </div>
                  </section>
                );
              }

              if (section.key === 'skills') {
                return (
                  <section key="skills" className="space-y-4">
                    <h2 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Skills
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {groupedSkills.map(([category, items]) => (
                        <div
                          key={category}
                          className="space-y-3 rounded-2xl border bg-card p-5 shadow-xs"
                        >
                          <h3 className="text-sm font-semibold tracking-tight">
                            {category}
                          </h3>
                          <div className="flex flex-wrap gap-1.5">
                            {items.map((skill) => (
                              <Badge
                                key={skill.id}
                                variant="secondary"
                                className="font-mono text-xs"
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
                  <section key="social_links" className="space-y-4">
                    <h2 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Connect
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {socialLinks.map((link) => {
                        const isMailto = link.url.startsWith('mailto:');
                        return (
                          <a
                            key={link.id}
                            href={link.url}
                            target={isMailto ? undefined : '_blank'}
                            rel={isMailto ? undefined : 'noopener noreferrer'}
                            data-analytics-event="social_click"
                            data-analytics-target-id={link.id}
                            className="flex items-center justify-between rounded-2xl border bg-card px-4 py-3.5 text-sm font-medium shadow-xs transition-colors hover:bg-muted/60"
                          >
                            <div className="min-w-0">
                              <p className="truncate">{link.label}</p>
                              <p className="font-mono text-[11px] text-muted-foreground uppercase">
                                {link.platform}
                              </p>
                            </div>
                            {!isMailto ? (
                              <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
                            ) : (
                              <Mail className="size-4 shrink-0 text-muted-foreground" />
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

        <footer className="border-t pt-6 text-xs text-muted-foreground">
          Built with{' '}
          <Link href="/" className="font-medium text-foreground underline">
            Folyn
          </Link>
        </footer>
      </div>
    </div>
  );
}
