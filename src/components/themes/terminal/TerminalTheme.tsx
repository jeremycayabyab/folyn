import Link from 'next/link';
import {
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Printer,
  Star,
  Terminal,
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

interface TerminalThemeProps {
  portfolio: PortfolioViewModel;
}

export function TerminalTheme({ portfolio }: TerminalThemeProps) {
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
          <div className="flex items-center justify-between border-b bg-muted/60 px-4 py-2.5 font-mono text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-muted-foreground/35" />
              <span className="size-2.5 rounded-full bg-muted-foreground/35" />
              <span className="size-2.5 rounded-full bg-muted-foreground/35" />
              <span className="ml-2 inline-flex items-center gap-1.5 text-foreground/85">
                <Terminal className="size-3.5" />
                ~/u/{portfolio.username}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: 'var(--portfolio-accent)' }}
              />
              <span>{portfolio.isPublished ? 'online' : 'draft'}</span>
            </div>
          </div>

          <div className="space-y-10 p-6 sm:p-8">
            <header className="space-y-6 border-b pb-8">
              <p
                className="font-mono text-xs font-semibold tracking-wide"
                style={{ color: 'var(--portfolio-accent)' }}
              >
                $ whoami
              </p>

              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div
                  className={`flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border font-mono text-xl font-semibold ${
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
                    <h1 className="font-mono text-2xl font-bold tracking-tight sm:text-3xl">
                      {profile.displayName}
                    </h1>
                    <span className="font-mono text-xs text-muted-foreground">
                      @{portfolio.username}
                    </span>
                  </div>

                  {profile.headline ? (
                    <p className="font-mono text-sm font-medium text-foreground/90 sm:text-base">
                      {profile.headline}
                    </p>
                  ) : null}

                  {profile.location ? (
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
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
                <p className="max-w-2xl text-sm leading-relaxed whitespace-pre-line text-muted-foreground sm:text-base">
                  {profile.bio}
                </p>
              ) : null}

              {profile.resumeUrl || showPrintableResume || profile.contactEmail ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {profile.resumeUrl ? (
                    <a
                      href={profile.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-analytics-event="resume_click"
                      className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-mono text-xs font-medium text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: 'var(--portfolio-accent)' }}
                    >
                      <FileText className="size-3.5" />
                      ./resume.pdf
                    </a>
                  ) : null}

                  {showPrintableResume ? (
                    <Link
                      href={printableResumeHref}
                      data-analytics-event="resume_click"
                      className={
                        profile.resumeUrl
                          ? 'inline-flex items-center gap-1.5 rounded-md border bg-background px-3.5 py-2 font-mono text-xs font-medium transition-colors hover:bg-muted'
                          : 'inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-mono text-xs font-medium text-white transition-opacity hover:opacity-90'
                      }
                      style={
                        profile.resumeUrl
                          ? undefined
                          : { backgroundColor: 'var(--portfolio-accent)' }
                      }
                    >
                      {profile.resumeUrl ? (
                        <Printer className="size-3.5" />
                      ) : (
                        <FileText className="size-3.5" />
                      )}
                      {profile.resumeUrl ? './resume --print' : './resume'}
                    </Link>
                  ) : null}

                  {profile.contactEmail ? (
                    <a
                      href={`mailto:${profile.contactEmail}`}
                      className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3.5 py-2 font-mono text-xs font-medium transition-colors hover:bg-muted"
                    >
                      <Mail className="size-3.5" />
                      {profile.contactEmail}
                    </a>
                  ) : null}
                </div>
              ) : null}
            </header>

            {visibleSections.length === 0 ? (
              <section className="rounded-lg border border-dashed bg-muted/20 p-8 text-center font-mono text-xs text-muted-foreground">
                No portfolio sections have been added yet.
              </section>
            ) : (
              <div className="space-y-10">
                {visibleSections.map((section) => {
                  if (section.key === 'projects') {
                    return (
                      <section key="projects" className="space-y-4">
                        <h2
                          className="font-mono text-xs font-semibold tracking-wide"
                          style={{ color: 'var(--portfolio-accent)' }}
                        >
                          $ ls -la ./projects
                        </h2>

                        <div className="space-y-3">
                          {projects.map((project) => (
                            <article
                              key={project.id}
                              className="rounded-lg border bg-background/70 p-5 transition-colors hover:bg-muted/20"
                            >
                              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                {project.imageUrl ? (
                                  <div className="h-24 w-full shrink-0 overflow-hidden rounded-md border bg-muted sm:w-36">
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
                                    <h3 className="font-mono text-base font-semibold tracking-tight">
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

                                  {project.tags.length > 0 ? (
                                    <div className="flex flex-wrap gap-1.5 pt-0.5">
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
                                    <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs">
                                      {project.liveUrl ? (
                                        <a
                                          href={project.liveUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          data-analytics-event="project_click"
                                          data-analytics-target-id={project.id}
                                          className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
                                          style={{
                                            color: 'var(--portfolio-accent)',
                                          }}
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
                              </div>
                            </article>
                          ))}
                        </div>
                      </section>
                    );
                  }

                  if (section.key === 'experiences') {
                    return (
                      <section key="experiences" className="space-y-4">
                        <h2
                          className="font-mono text-xs font-semibold tracking-wide"
                          style={{ color: 'var(--portfolio-accent)' }}
                        >
                          $ git log --experience
                        </h2>

                        <div className="space-y-5 border-l pl-5">
                          {experiences.map((exp) => (
                            <article key={exp.id} className="relative space-y-1.5">
                              <span
                                className="absolute top-1.5 -left-[25px] size-2 rounded-full border border-background"
                                style={{
                                  backgroundColor: 'var(--portfolio-accent)',
                                }}
                              />

                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="font-mono text-sm font-semibold tracking-tight sm:text-base">
                                  {exp.role}{' '}
                                  <span className="font-normal text-muted-foreground">
                                    @
                                  </span>{' '}
                                  {exp.companyUrl ? (
                                    <a
                                      href={exp.companyUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline underline-offset-4"
                                      style={{ color: 'var(--portfolio-accent)' }}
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
                                <p className="font-mono text-xs text-muted-foreground">
                                  {exp.location}
                                </p>
                              ) : null}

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
                        <h2
                          className="font-mono text-xs font-semibold tracking-wide"
                          style={{ color: 'var(--portfolio-accent)' }}
                        >
                          $ cat ./education.log
                        </h2>

                        <div className="space-y-4 border-l pl-5">
                          {educations.map((edu) => (
                            <article key={edu.id} className="relative space-y-1.5">
                              <span
                                className="absolute top-1.5 -left-[25px] size-2 rounded-full border border-background"
                                style={{
                                  backgroundColor: 'var(--portfolio-accent)',
                                }}
                              />

                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="font-mono text-sm font-semibold tracking-tight sm:text-base">
                                  {edu.degree}
                                  {edu.fieldOfStudy ? (
                                    <span className="font-normal text-muted-foreground">
                                      {' '}
                                      in {edu.fieldOfStudy}
                                    </span>
                                  ) : null}{' '}
                                  <span className="font-normal text-muted-foreground">
                                    @
                                  </span>{' '}
                                  {edu.institutionUrl ? (
                                    <a
                                      href={edu.institutionUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline underline-offset-4"
                                      style={{ color: 'var(--portfolio-accent)' }}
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
                                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                                  {edu.location ? (
                                    <span>{edu.location}</span>
                                  ) : null}
                                  {edu.gpaOrHonors ? (
                                    <Badge
                                      variant="outline"
                                      className="font-mono text-[11px]"
                                    >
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
                      <section key="certifications" className="space-y-4">
                        <h2
                          className="font-mono text-xs font-semibold tracking-wide"
                          style={{ color: 'var(--portfolio-accent)' }}
                        >
                          $ ls -la ./certifications
                        </h2>

                        <div
                          className={
                            certifications.length === 1
                              ? 'grid gap-3'
                              : 'grid gap-3 sm:grid-cols-2'
                          }
                        >
                          {certifications.map((cert) => (
                            <article
                              key={cert.id}
                              className="flex flex-col justify-between gap-2.5 rounded-lg border bg-background/70 p-4"
                            >
                              <div className="space-y-1">
                                <h3 className="font-mono text-sm font-semibold tracking-tight">
                                  {cert.name}
                                </h3>
                                <p className="font-mono text-xs text-muted-foreground">
                                  {cert.issuer} ·{' '}
                                  {formatMonthYear(cert.issueDate)}
                                  {cert.expirationDate
                                    ? ` -> ${formatMonthYear(cert.expirationDate)}`
                                    : ''}
                                </p>
                                {cert.credentialId ? (
                                  <p className="font-mono text-[11px] text-muted-foreground">
                                    id: {cert.credentialId}
                                  </p>
                                ) : null}
                              </div>

                              {cert.credentialUrl ? (
                                <a
                                  href={cert.credentialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex w-fit items-center gap-1 font-mono text-xs font-medium underline underline-offset-4"
                                  style={{ color: 'var(--portfolio-accent)' }}
                                >
                                  verify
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
                      <section key="skills" className="space-y-4">
                        <h2
                          className="font-mono text-xs font-semibold tracking-wide"
                          style={{ color: 'var(--portfolio-accent)' }}
                        >
                          $ cat ./skills.json
                        </h2>

                        <div
                          className={
                            groupedSkills.length === 1
                              ? 'grid gap-3'
                              : 'grid gap-3 sm:grid-cols-2'
                          }
                        >
                          {groupedSkills.map(([category, items]) => (
                            <div
                              key={category}
                              className="space-y-2.5 rounded-lg border bg-background/70 p-4"
                            >
                              <h3 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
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
                        <h2
                          className="font-mono text-xs font-semibold tracking-wide"
                          style={{ color: 'var(--portfolio-accent)' }}
                        >
                          $ ./connect.sh
                        </h2>

                        <div
                          className={
                            socialLinks.length === 1
                              ? 'grid gap-2.5'
                              : 'grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3'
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
                                className="flex items-center justify-between rounded-lg border bg-background/70 px-3.5 py-2.5 font-mono text-xs transition-colors hover:bg-muted/60"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-foreground">
                                    {link.label}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground uppercase">
                                    {link.platform}
                                  </p>
                                </div>
                                {!isMailto ? (
                                  <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
                                ) : (
                                  <Mail className="size-3.5 shrink-0 text-muted-foreground" />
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

            <footer className="flex items-center justify-between border-t pt-6 font-mono text-xs text-muted-foreground">
              <span>
                Built with{' '}
                <Link
                  href="/"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  Folyn
                </Link>
              </span>
              <span>exit 0</span>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
