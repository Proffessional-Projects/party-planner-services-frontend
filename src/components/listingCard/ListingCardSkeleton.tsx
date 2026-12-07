import { Skeleton } from '@/components/ui/skeleton'

const ListingCardSkeleton = () => {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-gray-200 shadow-sm">
      {/* Image area */}
      <Skeleton className="h-64 w-full rounded-none" />

      <div className="flex flex-1 flex-col gap-3 p-5">
        {/* Title + location + price */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-32" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-14" />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </div>

        {/* Chips row */}
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-28 rounded-full" />
        </div>

        {/* Vendor + status / actions */}
        <div className="mt-1 flex items-center justify-between rounded-lg bg-muted p-2">
          <div className="flex items-center gap-2">
            <Skeleton className="size-8 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>

          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
    </article>
  )
}

export default ListingCardSkeleton
