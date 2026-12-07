import type { ReactNode } from 'react'

import Typography from '@/components/core/Typography'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

import type { OverviewPanelCardItem } from './OverviewPanelCard'

export const OverviewPanelCardLoader = ({ count = 3 }: { count?: number }) => (
  <>
    {Array.from({ length: count }).map((_, index) => (
      <Skeleton
        key={index}
        className="h-20 animate-pulse space-y-2 rounded-2xl bg-muted p-4"
      >
        <div className="flex h-3 w-2/3 items-center justify-between gap-4 rounded-xl bg-gray-300" />
        <div className="flex h-3 w-1/3 items-center justify-between gap-4 rounded-xl bg-gray-300" />
        <div className="flex h-3 w-1/4 items-center justify-between gap-4 rounded-xl bg-gray-300" />
      </Skeleton>
    ))}
  </>
)

export interface OverviewPanelCardListProps<
  TItem extends OverviewPanelCardItem
> {
  items: readonly TItem[]
  listClassName?: string
  itemClassName?: string
  renderItemRight?: (item: TItem) => ReactNode
}

export function OverviewPanelCardList<TItem extends OverviewPanelCardItem>({
  items,
  listClassName,
  itemClassName,
  renderItemRight
}: OverviewPanelCardListProps<TItem>) {
  return (
    <div className={cn('space-y-3', listClassName)}>
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            'flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4',
            itemClassName
          )}
        >
          <div>
            <Typography className="font-semibold text-party-charcoal">
              {item.title}
            </Typography>
            {item.meta ? (
              <Typography className="text-sm text-party-gray">
                {item.meta}
              </Typography>
            ) : null}
          </div>

          {item.right != null || renderItemRight != null ? (
            <div className="shrink-0">
              {item.right ?? renderItemRight?.(item)}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}
