'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { ExternalLink, Eye, Globe, GlobeLock, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { PublishActionState } from '@/lib/validation/profile';
import { togglePublishAction } from '@/server/actions/profile.actions';

interface PublishStatusBannerProps {
  username: string;
  initialPublished: boolean;
}

export function PublishStatusBanner({
  username,
  initialPublished,
}: PublishStatusBannerProps) {
  const [state, formAction, isPending] = useActionState<
    PublishActionState,
    FormData
  >(togglePublishAction, { isPublished: initialPublished });

  const isPublished = state.isPublished ?? initialPublished;
  const publicPath = `/u/${username}`;

  return (
    <div className="rounded-xl border bg-card px-4 py-3 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <Badge variant={isPublished ? 'default' : 'secondary'}>
            {isPublished ? 'Published' : 'Draft'}
          </Badge>
          <span className="text-muted-foreground">
            Portfolio link:{' '}
            {isPublished ? (
              <Link
                href={publicPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground underline underline-offset-4"
              >
                {publicPath}
                <ExternalLink className="size-3" />
              </Link>
            ) : (
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                {publicPath}
              </code>
            )}
          </span>
          <span className="text-xs text-muted-foreground">
            {isPublished
              ? 'Visible to anyone with your link.'
              : 'Private draft — only you can see it until you publish.'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/preview">
              <Eye className="size-3.5" />
              Preview
            </Link>
          </Button>

          <form action={formAction}>
            <input type="hidden" name="publish" value={String(!isPublished)} />
            <Button
              type="submit"
              size="sm"
              variant={isPublished ? 'outline' : 'default'}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Updating...
                </>
              ) : isPublished ? (
                <>
                  <GlobeLock className="size-3.5" />
                  Unpublish
                </>
              ) : (
                <>
                  <Globe className="size-3.5" />
                  Publish
                </>
              )}
            </Button>
          </form>
        </div>
      </div>

      {state.error ? (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
