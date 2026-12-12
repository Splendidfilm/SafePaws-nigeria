import { AnimalListSkeleton } from '@/components/ui/Skeleton'

export default function PetsLoading() {
  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <div className="h-8 w-56 skeleton-shimmer rounded-lg" />
          <div className="h-4 w-72 skeleton-shimmer rounded-lg" />
        </div>
      </div>
      <AnimalListSkeleton count={4} />
    </div>
  )
}
