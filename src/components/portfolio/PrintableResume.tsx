import type { CSSProperties } from 'react';
import {
  formatDateRange,
  formatMonthYear,
  groupSkillsByCategory,
} from '@/components/themes/format';
import {
  formatDisplayUrl,
  getPrintableSections,
  getResumeHeaderLinks,
} from '@/lib/portfolio/resume';
import type { PortfolioViewModel } from '@/lib/portfolio/view-model';

interface PrintableResumeProps {
  portfolio: PortfolioViewModel;
  portfolioUrl?: string;
}

/**
 * ATS-friendly, single-column printable resume sheet rendered purely
 * from `PortfolioViewModel`. Always renders crisp dark ink on white paper.
 */
export function PrintableResume({
  portfolio,
  portfolioUrl,
}: PrintableResumeProps) {
  const {
    profile,
    projects,
    experiences,
    educations,
    certifications,
    skills,
  } = portfolio;

  const printableSections = getPrintableSections(portfolio);
  const headerLinks = getResumeHeaderLinks(portfolio);
  const groupedSkills = groupSkillsByCategory(skills);
  const hasHeaderMeta = Boolean(
    profile.location ||
      profile.contactEmail ||
      portfolioUrl ||
      headerLinks.length > 0,
  );

  const style = {
    '--portfolio-accent': portfolio.accentColor,
  } as CSSProperties;

  return (
    <article
      style={style}
      className="mx-auto max-w-[820px] rounded-xl border border-zinc-200 bg-white px-6 py-8 text-zinc-900 shadow-sm sm:px-10 sm:py-10 print:max-w-none print:rounded-none print:border-0 print:px-0 print:py-0 print:shadow-none"
    >
      {/* Header */}
      <header
        className="border-b-2 pb-4"
        style={{ borderColor: 'var(--portfolio-accent)' }}
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            {profile.displayName}
          </h1>

          {profile.headline ? (
            <p className="text-sm font-medium text-zinc-700 sm:text-base">
              {profile.headline}
            </p>
          ) : null}
        </div>

        {hasHeaderMeta ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600">
            {profile.location ? <span>{profile.location}</span> : null}

            {profile.contactEmail ? (
              <a
                href={`mailto:${profile.contactEmail}`}
                className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
              >
                {profile.contactEmail}
              </a>
            ) : null}

            {portfolioUrl ? (
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
              >
                {formatDisplayUrl(portfolioUrl)}
              </a>
            ) : null}

            {headerLinks.map((link) => {
              const isMailto = link.url.startsWith('mailto:');
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={isMailto ? undefined : '_blank'}
                  rel={isMailto ? undefined : 'noopener noreferrer'}
                  data-analytics-event="social_click"
                  data-analytics-target-id={link.id}
                  className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
                >
                  {formatDisplayUrl(link.url)}
                </a>
              );
            })}
          </div>
        ) : null}
      </header>

      {/* Summary */}
      {profile.bio ? (
        <section className="mt-5">
          <h2 className="text-[11px] font-bold tracking-[0.14em] text-zinc-500 uppercase">
            Summary
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-zinc-800">
            {profile.bio}
          </p>
        </section>
      ) : null}

      {/* Ordered Resume Sections */}
      {printableSections.length === 0 ? (
        <section className="mt-6 rounded-lg border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500">
          Add experience, projects, education, certifications, or skills in your
          dashboard to populate your printable resume.
        </section>
      ) : (
        <div className="mt-5 space-y-5">
          {printableSections.map((section) => {
            if (section.key === 'experiences') {
              return (
                <section key="experiences" className="space-y-3">
                  <h2 className="border-b border-zinc-200 pb-1 text-[11px] font-bold tracking-[0.14em] text-zinc-500 uppercase">
                    Experience
                  </h2>

                  <div className="space-y-3.5">
                    {experiences.map((exp) => (
                      <div
                        key={exp.id}
                        className="break-inside-avoid space-y-1"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                          <h3 className="text-sm font-semibold text-zinc-950">
                            {exp.role}{' '}
                            <span className="font-normal text-zinc-500">·</span>{' '}
                            {exp.companyUrl ? (
                              <a
                                href={exp.companyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-700"
                              >
                                {exp.company}
                              </a>
                            ) : (
                              exp.company
                            )}
                          </h3>

                          <span className="text-xs text-zinc-600">
                            {formatDateRange(
                              exp.startDate,
                              exp.endDate,
                              exp.isCurrent,
                              '–',
                            )}
                            {exp.location ? ` · ${exp.location}` : ''}
                          </span>
                        </div>

                        {exp.description ? (
                          <p className="text-xs leading-relaxed whitespace-pre-line text-zinc-700 sm:text-sm">
                            {exp.description}
                          </p>
                        ) : null}

                        {exp.highlights.length > 0 ? (
                          <ul className="list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-zinc-700 sm:text-sm">
                            {exp.highlights.map((bullet, idx) => (
                              <li key={`${exp.id}-resume-highlight-${idx}`}>
                                {bullet}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (section.key === 'projects') {
              return (
                <section key="projects" className="space-y-3">
                  <h2 className="border-b border-zinc-200 pb-1 text-[11px] font-bold tracking-[0.14em] text-zinc-500 uppercase">
                    Projects
                  </h2>

                  <div className="space-y-3">
                    {projects.map((project) => (
                      <div
                        key={project.id}
                        className="break-inside-avoid space-y-1"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <h3 className="text-sm font-semibold text-zinc-950">
                              {project.title}
                            </h3>
                            {project.tags.length > 0 ? (
                              <span className="text-xs text-zinc-500">
                                {project.tags.join(' · ')}
                              </span>
                            ) : null}
                          </div>

                          {project.liveUrl || project.repoUrl ? (
                            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600">
                              {project.liveUrl ? (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-analytics-event="project_click"
                                  data-analytics-target-id={project.id}
                                  className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
                                >
                                  {formatDisplayUrl(project.liveUrl)}
                                </a>
                              ) : null}
                              {project.repoUrl ? (
                                <a
                                  href={project.repoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-analytics-event="project_click"
                                  data-analytics-target-id={project.id}
                                  className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
                                >
                                  {formatDisplayUrl(project.repoUrl)}
                                </a>
                              ) : null}
                            </div>
                          ) : null}
                        </div>

                        {project.summary ? (
                          <p className="text-xs font-medium text-zinc-800 sm:text-sm">
                            {project.summary}
                          </p>
                        ) : null}

                        {project.description ? (
                          <p className="text-xs leading-relaxed whitespace-pre-line text-zinc-700 sm:text-sm">
                            {project.description}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (section.key === 'educations') {
              return (
                <section key="educations" className="space-y-3">
                  <h2 className="border-b border-zinc-200 pb-1 text-[11px] font-bold tracking-[0.14em] text-zinc-500 uppercase">
                    Education
                  </h2>

                  <div className="space-y-3">
                    {educations.map((edu) => (
                      <div
                        key={edu.id}
                        className="break-inside-avoid space-y-1"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                          <h3 className="text-sm font-semibold text-zinc-950">
                            {edu.degree}
                            {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}{' '}
                            <span className="font-normal text-zinc-500">·</span>{' '}
                            {edu.institutionUrl ? (
                              <a
                                href={edu.institutionUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-700"
                              >
                                {edu.institution}
                              </a>
                            ) : (
                              edu.institution
                            )}
                          </h3>

                          <span className="text-xs text-zinc-600">
                            {formatDateRange(
                              edu.startDate,
                              edu.endDate,
                              edu.isCurrent,
                              '–',
                            )}
                            {edu.location ? ` · ${edu.location}` : ''}
                          </span>
                        </div>

                        {edu.gpaOrHonors ? (
                          <p className="text-xs font-medium text-zinc-700">
                            {edu.gpaOrHonors}
                          </p>
                        ) : null}

                        {edu.description ? (
                          <p className="text-xs leading-relaxed whitespace-pre-line text-zinc-700 sm:text-sm">
                            {edu.description}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (section.key === 'certifications') {
              return (
                <section key="certifications" className="space-y-2.5">
                  <h2 className="border-b border-zinc-200 pb-1 text-[11px] font-bold tracking-[0.14em] text-zinc-500 uppercase">
                    Certifications
                  </h2>

                  <ul className="space-y-1.5">
                    {certifications.map((cert) => (
                      <li
                        key={cert.id}
                        className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 text-xs sm:text-sm"
                      >
                        <span className="text-zinc-900">
                          <strong className="font-semibold">{cert.name}</strong>{' '}
                          <span className="text-zinc-500">·</span>{' '}
                          <span className="text-zinc-700">{cert.issuer}</span>
                          {cert.credentialId ? (
                            <span className="text-zinc-500">
                              {' '}
                              ({cert.credentialId})
                            </span>
                          ) : null}
                        </span>

                        <span className="text-xs text-zinc-600">
                          {formatMonthYear(cert.issueDate)}
                          {cert.expirationDate
                            ? ` – ${formatMonthYear(cert.expirationDate)}`
                            : ''}
                          {cert.credentialUrl ? (
                            <>
                              {' · '}
                              <a
                                href={cert.credentialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950"
                              >
                                Verify
                              </a>
                            </>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            }

            if (section.key === 'skills') {
              return (
                <section key="skills" className="space-y-2.5">
                  <h2 className="border-b border-zinc-200 pb-1 text-[11px] font-bold tracking-[0.14em] text-zinc-500 uppercase">
                    Skills
                  </h2>

                  <div className="space-y-1.5 text-xs sm:text-sm">
                    {groupedSkills.map(([category, items]) => (
                      <p key={category} className="leading-relaxed text-zinc-800">
                        <strong className="font-semibold text-zinc-950">
                          {category}:
                        </strong>{' '}
                        {items.map((skill) => skill.name).join(', ')}
                      </p>
                    ))}
                  </div>
                </section>
              );
            }

            return null;
          })}
        </div>
      )}
    </article>
  );
}
