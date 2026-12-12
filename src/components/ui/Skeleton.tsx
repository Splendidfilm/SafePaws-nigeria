import { cn } from '@/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('skeleton-shimmer rounded-lg', className)} />
}

export function AnimalCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start gap-3">
        <Skeleton className="h-14 w-14 shrink-0 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-52" />
          <Skeleton className="h-5 w-24 rounded-md" />
        </div>
      </div>
      <Skeleton className="mt-4 h-8 w-full" />
    </div>
  )
}

export function AnimalListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="Loading animal records">
      {Array.from({ length: count }).map((_, index) => (
        <AnimalCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function DashboardHomeSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 lg:space-y-7" aria-busy="true" aria-label="Loading dashboard">
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm md:p-8">
        <Skeleton className="h-5 w-56 rounded-full" />
        <Skeleton className="mt-4 h-8 w-72 max-w-full" />
        <Skeleton className="mt-3 h-4 w-full max-w-xl" />
        <div className="mt-5 flex gap-2">
          <Skeleton className="h-11 w-40 rounded-xl" />
          <Skeleton className="h-11 w-36 rounded-xl" />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-7 w-14" />
            <Skeleton className="mt-2 h-3 w-32" />
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12 xl:gap-7">
        <div className="space-y-6 xl:col-span-8">
          <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="mt-4 h-20 w-full rounded-xl" />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          </section>
          <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
            <Skeleton className="h-5 w-36" />
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <Skeleton className="h-32 w-full rounded-2xl" />
              <Skeleton className="h-32 w-full rounded-2xl" />
            </div>
          </section>
        </div>
        <div className="space-y-5 xl:col-span-4">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
