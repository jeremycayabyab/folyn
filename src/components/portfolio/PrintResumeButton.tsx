'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PrintResumeButtonProps {
  trackAnalytics?: boolean;
}

export function PrintResumeButton({
  trackAnalytics = false,
}: PrintResumeButtonProps) {
  return (
    <Button
      type="button"
      size="sm"
      onClick={() => window.print()}
      data-analytics-event={trackAnalytics ? 'resume_click' : undefined}
    >
      <Printer className="size-3.5" />
      Print / Save as PDF
    </Button>
  );
}
