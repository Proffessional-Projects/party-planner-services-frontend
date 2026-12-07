import type { ComponentProps, ReactNode } from 'react'

import AsyncListState from '@/components/core/AsyncListState'
import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'

import {
  OverviewPanelCardList,
  OverviewPanelCardLoader
} from './OverviewPanelCardParts'

export interface OverviewPanelCardItem {
  id: string
  title: ReactNode
  meta?: ReactNode
  right?: ReactNode
  amount?: ReactNode
}

export interface OverviewPanelCardProps<
  TItem extends OverviewPanelCardItem = OverviewPanelCardItem
> {
  title: ReactNode
  titleVariant?: ComponentProps<typeof Typography>['variant']
  icon?: ReactNode
  headerRight?: ReactNode
  emptyText?: ReactNode
  isLoading?: boolean
  items?: readonly TItem[] | null
  renderItemRight?: (item: TItem) => ReactNode
  emptyHeading?: string
  emptyDescription?: string
  emptyIcon?: ReactNode
  listClassName?: string
  itemClassName?: string
  className?: string
  bodyClassName?: string
}

export const OverviewPanelCard = <
  TItem extends OverviewPanelCardItem = OverviewPanelCardItem
>({
  title,
  titleVariant = 'subtitle',
  icon,
  headerRight,
  emptyText,
  isLoading = false,
  items,
  renderItemRight,
  emptyHeading,
  emptyDescription,
  emptyIcon,
  listClassName,
  itemClassName,
  className,
  bodyClassName
}: OverviewPanelCardProps<TItem>) => {
  const shouldRenderList = items !== undefined

  let body: ReactNode = null

  if (shouldRenderList) {
    body = (
      <AsyncListState
        isLoading={isLoading}
        items={items}
        emptyHeading={emptyHeading}
        emptyDescription={emptyDescription}
        emptyIcon={emptyIcon}
        loader={<OverviewPanelCardLoader />}
      >
        {(resolvedItems) => (
          <OverviewPanelCardList
            items={resolvedItems}
            listClassName={listClassName}
            itemClassName={itemClassName}
            renderItemRight={renderItemRight}
          />
        )}
      </AsyncListState>
    )
  } else if (emptyText) {
    body = (
      <Typography className="text-sm text-party-gray">{emptyText}</Typography>
    )
  }

  return (
    <div
      className={cn(
        'rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Typography
          variant={titleVariant}
          className="flex items-center gap-2 font-semibold text-party-charcoal"
        >
          {icon ? (
            <span className="text-party-gray [&_svg]:size-6">{icon}</span>
          ) : null}
          {title}
        </Typography>

        {headerRight ? <div className="shrink-0">{headerRight}</div> : null}
      </div>

      <div className={cn('mt-4', bodyClassName)}>{body}</div>
    </div>
  )
}

export default OverviewPanelCard
