import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function OnboardingLoading() {
  return (
    <main
      className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-6 py-12"
      role="status"
      aria-busy="true"
      aria-label="Loading onboarding"
    >
      <span className="sr-only">Loading onboarding...</span>

      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-5 w-24 rounded-md" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-24 rounded-lg" />
          <Skeleton className="h-8 w-20 rounded-md" />
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-12 shrink-0" />
              <Skeleton className="h-9 w-full" />
            </div>
            <Skeleton className="h-3.5 w-72 max-w-full" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-9 w-full" />
          </div>

          <Skeleton className="h-9 w-full rounded-md" />
        </CardContent>
      </Card>
    </main>
  );
}
