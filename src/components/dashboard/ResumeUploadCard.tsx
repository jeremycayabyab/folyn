'use client';

import { useActionState, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  FileText,
  Link2,
  Loader2,
  Printer,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SubmitButton } from '@/components/ui/submit-button';
import { validateResumeFile } from '@/lib/utils/resume-file';
import type { ResumeActionState } from '@/lib/validation/profile';
import {
  removeResumeAction,
  updateResumeUrlAction,
  uploadResumeAction,
} from '@/server/actions/profile.actions';

interface ResumeUploadCardProps {
  resumeUrl: string | null;
  isUploadedPdf: boolean;
}

type ResumeMode = 'pdf' | 'link';

const INITIAL_STATE: ResumeActionState = {};

export function ResumeUploadCard({
  resumeUrl,
  isUploadedPdf,
}: ResumeUploadCardProps) {
  const [mode, setMode] = useState<ResumeMode>(
    resumeUrl && !isUploadedPdf ? 'link' : 'pdf',
  );
  const [clientError, setClientError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const fileFormRef = useRef<HTMLFormElement>(null);

  const [uploadState, uploadAction, isUploadPending] = useActionState<
    ResumeActionState,
    FormData
  >(async (prevState, formData) => {
    const result = await uploadResumeAction(prevState, formData);
    if (result.success) {
      fileFormRef.current?.reset();
      setConfirmRemove(false);
    }
    return result;
  }, INITIAL_STATE);

  const [linkState, linkAction, isLinkPending] = useActionState(
    updateResumeUrlAction,
    INITIAL_STATE,
  );

  const [removeState, removeAction, isRemoving] = useActionState<
    ResumeActionState,
    FormData
  >(async () => {
    const result = await removeResumeAction();
    if (result.success) {
      setConfirmRemove(false);
    }
    return result;
  }, INITIAL_STATE);

  const activeState = mode === 'pdf' ? uploadState : linkState;
  const errorMessage =
    (mode === 'pdf' ? clientError : null) ??
    removeState.error ??
    activeState.error;
  const successMessage =
    mode === 'pdf' && clientError
      ? undefined
      : (removeState.success ?? activeState.success);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setClientError(null);
      return;
    }

    const validation = validateResumeFile({
      size: file.size,
      type: file.type,
      name: file.name,
    });
    if (!validation.ok) {
      setClientError(validation.error);
      event.target.value = '';
      return;
    }

    setClientError(null);
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-base">Resume / CV</CardTitle>
          <CardDescription>
            Upload a PDF resume (up to 2 MB) or link to an external resume. You
            also get an auto-generated printable resume built from your
            portfolio.
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" asChild className="shrink-0">
          <Link href="/dashboard/preview/resume">
            <Printer className="size-3.5" />
            Printable resume
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {resumeUrl ? (
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileText className="size-4 shrink-0 text-primary" />
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Active resume</span>
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    {isUploadedPdf ? 'Uploaded PDF' : 'External link'}
                  </Badge>
                </div>
                {!isUploadedPdf ? (
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {resumeUrl}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-3.5" />
                  Open
                </a>
              </Button>
              {confirmRemove ? (
                <div className="flex items-center gap-1.5">
                  <form action={removeAction}>
                    <SubmitButton
                      variant="destructive"
                      size="sm"
                      pendingText="Removing..."
                      disabled={isRemoving}
                    >
                      Confirm
                    </SubmitButton>
                  </form>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmRemove(false)}
                    disabled={isRemoving}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmRemove(true)}
                  disabled={isUploadPending || isLinkPending}
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </Button>
              )}
            </div>
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Resume source"
          className="inline-flex rounded-md border bg-muted/40 p-1"
        >
          <button
            type="button"
            onClick={() => {
              setMode('pdf');
              setClientError(null);
            }}
            aria-pressed={mode === 'pdf'}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'pdf'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Upload className="size-3.5" />
            Upload PDF
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('link');
              setClientError(null);
            }}
            aria-pressed={mode === 'link'}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'link'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Link2 className="size-3.5" />
            External Link
          </button>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground"
          >
            {successMessage}
          </div>
        ) : null}

        {mode === 'pdf' ? (
          <form
            ref={fileFormRef}
            action={uploadAction}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="profile-resume-pdf">Choose PDF file</Label>
              <Input
                id="profile-resume-pdf"
                name="resume"
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                required
              />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={isUploadPending || Boolean(clientError)}
            >
              {isUploadPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="size-3.5" />
                  {isUploadedPdf ? 'Replace PDF' : 'Upload PDF'}
                </>
              )}
            </Button>
          </form>
        ) : (
          <form
            action={linkAction}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="profile-resume-url">External resume URL</Label>
              <Input
                id="profile-resume-url"
                name="resumeUrl"
                type="url"
                defaultValue={!isUploadedPdf ? (resumeUrl ?? '') : ''}
                placeholder="https://drive.google.com/file/d/..."
                required
              />
            </div>
            <Button type="submit" size="sm" disabled={isLinkPending}>
              {isLinkPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="size-3.5" />
                  Save link
                </>
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
