import { cn } from '@/lib/utils/cn';

interface FolynLogoProps {
  className?: string;
}

/**
 * Folyn Modular Bento Grid "F" brand mark.
 * Uses `currentColor` for neutral blocks so it adapts cleanly to Light and Dark mode.
 */
export function FolynLogo({ className }: FolynLogoProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={cn('size-6 shrink-0 text-foreground', className)}
    >
      <rect x="10" y="10" width="80" height="22" rx="5" fill="currentColor" />
      <rect x="10" y="38" width="24" height="24" rx="5" fill="currentColor" />
      <rect
        x="40"
        y="38"
        width="40"
        height="24"
        rx="5"
        className="fill-blue-600 dark:fill-blue-500"
      />
      <rect x="10" y="68" width="24" height="22" rx="5" fill="currentColor" />
    </svg>
  );
}
