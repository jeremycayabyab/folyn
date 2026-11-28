import { Skeleton } from '@/components/ui/skeleton';

export function PublicPortfolioSkeleton() {
  return (
    <div
      className="min-h-screen bg-background text-foreground"
      role="status"
      aria-busy="true"
      aria-label="Loading portfolio"
    >
      <span className="sr-only">Loading portfolio...</span>

      <div className="mx-auto flex max-w-3xl flex-col gap-14 px-6 py-16">
        <header className="space-y-6 border-b pb-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Skeleton className="size-20 shrink-0 rounded-full" />

            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <Skeleton className="h-8 w-52" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-5 w-72 max-w-full" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-4/5 max-w-xl" />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Skeleton className="h-9 w-28 rounded-md" />
            <Skeleton className="h-9 w-44 rounded-md" />
          </div>
        </header>

        <div className="space-y-12">
          <section className="space-y-5">
            <Skeleton className="h-3.5 w-24" />
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="space-y-3 rounded-xl border bg-card p-5 shadow-xs"
                >
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-full max-w-lg" />
                  <Skeleton className="h-4 w-3/4 max-w-md" />
                  <div className="flex gap-1.5 pt-1">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-5 w-14" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-5">
            <Skeleton className="h-3.5 w-24" />
            <div className="space-y-6 border-l pl-5">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Skeleton className="h-5 w-52" />
                    <Skeleton className="h-3.5 w-28" />
                  </div>
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-4 w-full max-w-lg" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
