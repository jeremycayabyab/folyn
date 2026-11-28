'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SubmitButton } from '@/components/ui/submit-button';

interface SectionItemControlsProps {
  itemId: string;
  idFieldName: string;
  itemLabel: string;
  isFirst: boolean;
  isLast: boolean;
  reorderAction: (formData: FormData) => Promise<void>;
  deleteAction: (formData: FormData) => Promise<void>;
  onEdit: () => void;
}

export function SectionItemControls({
  itemId,
  idFieldName,
  itemLabel,
  isFirst,
  isLast,
  reorderAction,
  deleteAction,
  onEdit,
}: SectionItemControlsProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
      <form action={reorderAction}>
        <input type="hidden" name={idFieldName} value={itemId} />
        <input type="hidden" name="direction" value="up" />
        <SubmitButton
          pendingIconOnly
          variant="outline"
          size="icon"
          disabled={isFirst}
          aria-label={`Move ${itemLabel} up`}
          title="Move up"
        >
          <ArrowUp className="size-3.5" />
        </SubmitButton>
      </form>

      <form action={reorderAction}>
        <input type="hidden" name={idFieldName} value={itemId} />
        <input type="hidden" name="direction" value="down" />
        <SubmitButton
          pendingIconOnly
          variant="outline"
          size="icon"
          disabled={isLast}
          aria-label={`Move ${itemLabel} down`}
          title="Move down"
        >
          <ArrowDown className="size-3.5" />
        </SubmitButton>
      </form>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setConfirmDelete(false);
          onEdit();
        }}
      >
        <Pencil className="size-3.5" />
        Edit
      </Button>

      {confirmDelete ? (
        <div className="flex items-center gap-1">
          <form action={deleteAction}>
            <input type="hidden" name={idFieldName} value={itemId} />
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
          aria-label={`Delete ${itemLabel}`}
          title="Delete"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
        </Button>
      )}
    </div>
  );
}
