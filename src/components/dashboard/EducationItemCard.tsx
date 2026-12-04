'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { EducationRow } from '@/db/schema';
import { EducationForm } from '@/components/dashboard/EducationForm';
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
  deleteEducationAction,
  reorderEducationAction,
} from '@/server/actions/educations.actions';

interface EducationItemCardProps {
  education: EducationRow;
  isFirst: boolean;
  isLast: boolean;
}

export function EducationItemCard({
  education,
  isFirst,
  isLast,
}: EducationItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Edit Education</CardTitle>
          <CardDescription>
            Update {education.degree} at {education.institution}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EducationForm
            mode="edit"
            initialEducation={education}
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
            <h3 className="font-semibold tracking-tight">{education.degree}</h3>
            {education.fieldOfStudy ? (
              <span className="text-sm text-muted-foreground">
                in {education.fieldOfStudy}
              </span>
            ) : null}
            <span className="text-sm text-muted-foreground">·</span>
            {education.institutionUrl ? (
              <a
                href={education.institutionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4"
              >
                {education.institution}
                <ExternalLink className="size-3" />
              </a>
            ) : (
              <span className="text-sm font-medium">
                {education.institution}
              </span>
            )}
            {education.isCurrent ? (
              <Badge variant="secondary">Current</Badge>
            ) : null}
            {education.gpaOrHonors ? (
              <Badge variant="outline" className="font-mono text-[11px]">
                {education.gpaOrHonors}
              </Badge>
            ) : null}
          </div>

          <p className="font-mono text-xs text-muted-foreground">
            {formatDateRange(
              education.startDate,
              education.endDate,
              education.isCurrent,
            )}
            {education.location ? ` · ${education.location}` : ''}
          </p>

          {education.description ? (
            <p className="line-clamp-3 text-sm whitespace-pre-line text-muted-foreground">
              {education.description}
            </p>
          ) : null}
        </div>

        <SectionItemControls
          itemId={education.id}
          idFieldName="educationId"
          itemLabel={`${education.degree} at ${education.institution}`}
          isFirst={isFirst}
          isLast={isLast}
          reorderAction={reorderEducationAction}
          deleteAction={deleteEducationAction}
          onEdit={() => setIsEditing(true)}
        />
      </CardContent>
    </Card>
  );
}
