'use client';

import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';

export interface SubmitButtonProps extends ButtonProps {
  pendingText?: string;
  pendingIconOnly?: boolean;
}

/**
 * Form submit button backed by React `useFormStatus()` so inline Server Action
 * forms disable automatically and display a spinner while submitting.
 */
export function SubmitButton({
  children,
  disabled,
  pendingText,
  pendingIconOnly = false,
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      {...props}
    >
      {pending ? (
        pendingIconOnly ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <>
            <Loader2 className="size-3.5 animate-spin" />
            {pendingText ?? children}
          </>
        )
      ) : (
        children
      )}
    </Button>
  );
}
