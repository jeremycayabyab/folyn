'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { ExperienceRow } from '@/db/schema';
import { ExperienceForm } from '@/components/dashboard/ExperienceForm';
import { SectionItemControls } from '@/components/dashboard/SectionItemControls';
import { formatDateRange } from '@/components/themes/format';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  deleteExperienceAction,
  reorderExperienceAction,
} from '@/server/actions/experiences.actions';

interface ExperienceItemCardProps {
  experience: ExperienceRow;
  isFirst: boolean;
  isLast: boolean;
}

export function ExperienceItemCard({
  experience,
  isFirst,
  isLast,
}: ExperienceItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Edit Experience</CardTitle>
          <CardDescription>
            Update {experience.role} at {experience.company}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ExperienceForm
            mode="edit"
            initialExperience={experience}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold tracking-tight">{experience.role}</h3>
            <span className="text-sm text-muted-foreground">·</span>
            {experience.companyUrl ? (
              <a
                href={experience.companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4"
              >
                {experience.company}
                <ExternalLink className="size-3" />
              </a>
            ) : (
              <span className="text-sm font-medium">{experience.company}</span>
            )}
            {experience.isCurrent ? (
              <Badge variant="secondary">Current</Badge>
            ) : null}
          </div>

          <p className="font-mono text-xs text-muted-foreground">
            {formatDateRange(
              experience.startDate,
              experience.endDate,
              experience.isCurrent,
            )}
            {experience.location ? ` · ${experience.location}` : ''}
          </p>

          {experience.description ? (
            <p className="line-clamp-3 text-sm whitespace-pre-line text-muted-foreground">
              {experience.description}
            </p>
          ) : null}

          {experience.highlights.length > 0 ? (
            <ul className="list-disc space-y-1 pl-4 text-sm text-muted-foreground">
              {experience.highlights.map((bullet, idx) => (
                <li key={`${experience.id}-highlight-${idx}`}>{bullet}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <SectionItemControls
          itemId={experience.id}
          idFieldName="experienceId"
          itemLabel={`${experience.role} at ${experience.company}`}
          isFirst={isFirst}
          isLast={isLast}
          reorderAction={reorderExperienceAction}
          deleteAction={deleteExperienceAction}
          onEdit={() => setIsEditing(true)}
        />
      </CardContent>
    </Card>
  );
}
