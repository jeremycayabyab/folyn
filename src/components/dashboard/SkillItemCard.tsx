'use client';

import { useState } from 'react';
import type { SkillRow } from '@/db/schema';
import { SectionItemControls } from '@/components/dashboard/SectionItemControls';
import { SkillForm } from '@/components/dashboard/SkillForm';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  deleteSkillAction,
  reorderSkillAction,
} from '@/server/actions/skills.actions';

interface SkillItemCardProps {
  skill: SkillRow;
  isFirst: boolean;
  isLast: boolean;
}

export function SkillItemCard({ skill, isFirst, isLast }: SkillItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Edit Skill</CardTitle>
          <CardDescription>Update {skill.name}</CardDescription>
        </CardHeader>
        <CardContent>
          <SkillForm
            mode="edit"
            initialSkill={skill}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold tracking-tight">{skill.name}</span>
          <Badge variant="secondary">{skill.category}</Badge>
          {skill.proficiency ? (
            <Badge variant="outline" className="font-mono text-[11px] capitalize">
              {skill.proficiency}
            </Badge>
          ) : null}
        </div>

        <SectionItemControls
          itemId={skill.id}
          idFieldName="skillId"
          itemLabel={skill.name}
          isFirst={isFirst}
          isLast={isLast}
          reorderAction={reorderSkillAction}
          deleteAction={deleteSkillAction}
          onEdit={() => setIsEditing(true)}
        />
      </CardContent>
    </Card>
  );
}
