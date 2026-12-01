'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import type { ProjectRow } from '@/db/schema';
import { ProjectForm } from '@/components/dashboard/ProjectForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SubmitButton } from '@/components/ui/submit-button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  deleteProjectAction,
  reorderProjectAction,
  toggleProjectFeaturedAction,
} from '@/server/actions/projects.actions';

interface ProjectItemCardProps {
  project: ProjectRow;
  isFirst: boolean;
  isLast: boolean;
}

export function ProjectItemCard({
  project,
  isFirst,
  isLast,
}: ProjectItemCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Edit Project</CardTitle>
          <CardDescription>
            Update details for <span className="font-medium">{project.title}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProjectForm
            mode="edit"
            initialProject={project}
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
        <div className="flex min-w-0 flex-1 gap-4">
          {project.imageUrl ? (
            <div className="hidden size-20 shrink-0 overflow-hidden rounded-lg border bg-muted sm:block">
              {/* eslint-disable-next-line @next/next/no-img-element -- Displays user-owned Storage or external project thumbnail URLs */}
              <img
                src={project.imageUrl}
                alt={`${project.title} thumbnail`}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            </div>
          ) : null}

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold tracking-tight">{project.title}</h3>
              {project.isFeatured ? (
                <Badge variant="default" className="gap-1">
                  <Star className="size-3 fill-current" />
                  Featured
                </Badge>
              ) : null}
            </div>

            {project.summary ? (
              <p className="text-sm text-muted-foreground">{project.summary}</p>
            ) : null}

            {project.description ? (
              <p className="line-clamp-2 text-xs text-muted-foreground/80">
                {project.description}
              </p>
            ) : null}

            {project.tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="font-mono text-[11px]">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}

            {project.liveUrl || project.repoUrl ? (
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4"
                  >
                    Live site
                    <ExternalLink className="size-3" />
                  </a>
                ) : null}
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
                  >
                    Source
                    <ExternalLink className="size-3" />
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
          <form action={reorderProjectAction}>
            <input type="hidden" name="projectId" value={project.id} />
            <input type="hidden" name="direction" value="up" />
            <SubmitButton
              pendingIconOnly
              variant="outline"
              size="icon"
              disabled={isFirst}
              aria-label={`Move ${project.title} up`}
              title="Move up"
            >
              <ArrowUp className="size-3.5" />
            </SubmitButton>
          </form>

          <form action={reorderProjectAction}>
            <input type="hidden" name="projectId" value={project.id} />
            <input type="hidden" name="direction" value="down" />
            <SubmitButton
              pendingIconOnly
              variant="outline"
              size="icon"
              disabled={isLast}
              aria-label={`Move ${project.title} down`}
              title="Move down"
            >
              <ArrowDown className="size-3.5" />
            </SubmitButton>
          </form>

          <form action={toggleProjectFeaturedAction}>
            <input type="hidden" name="projectId" value={project.id} />
            <input
              type="hidden"
              name="isFeatured"
              value={String(!project.isFeatured)}
            />
            <SubmitButton
              pendingIconOnly
              variant={project.isFeatured ? 'secondary' : 'outline'}
              size="icon"
              aria-label={
                project.isFeatured
                  ? `Unfeature ${project.title}`
                  : `Feature ${project.title}`
              }
              title={project.isFeatured ? 'Unfeature' : 'Feature'}
            >
              <Star
                className={`size-3.5 ${project.isFeatured ? 'fill-current' : ''}`}
              />
            </SubmitButton>
          </form>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setConfirmDelete(false);
              setIsEditing(true);
            }}
          >
            <Pencil className="size-3.5" />
            Edit
          </Button>

          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <form action={deleteProjectAction}>
                <input type="hidden" name="projectId" value={project.id} />
                <SubmitButton
                  variant="destructive"
                  size="sm"
                  pendingText="Deleting..."
                >
                  Confirm
                </SubmitButton>
              </form>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${project.title}`}
              title="Delete project"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
