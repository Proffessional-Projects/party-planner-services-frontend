import type { ReactNode } from 'react'

import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'

const { common } = strings

interface CenteredEmptyStateProps {
  icon?: ReactNode
  heading?: string
  description?: string
}

const CenteredEmptyState = ({
  icon,
  heading,
  description
}: CenteredEmptyStateProps) => {
  return (
    <div className="flex min-h-[260px] w-full flex-1 items-center justify-center">
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        {icon && (
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            {icon}
          </div>
        )}
        {heading && (
          <Typography className="text-base font-semibold">{heading}</Typography>
        )}
        {description && (
          <Typography className="text-sm">{description}</Typography>
        )}
      </div>
    </div>
  )
}

interface AsyncListStateProps<T> {
  isLoading: boolean
  items?: readonly T[] | null
  loader?: ReactNode
  emptyHeading?: string
  emptyDescription?: string
  emptyIcon?: ReactNode
  emptyFallback?: ReactNode
  children: (items: readonly T[]) => ReactNode
}

const AsyncListState = <T,>({
  isLoading,
  items,
  loader,
  emptyHeading,
  emptyDescription,
  emptyIcon,
  emptyFallback,
  children
}: AsyncListStateProps<T>) => {
  if (isLoading) {
    if (loader) return <>{loader}</>

    return <CenteredEmptyState heading={common.loading} />
  }

  if (!items || items.length === 0) {
    if (emptyFallback) return <>{emptyFallback}</>

    return (
      <CenteredEmptyState
        icon={emptyIcon}
        heading={emptyHeading}
        description={emptyDescription}
      />
    )
  }

  return <>{children(items)}</>
}

export default AsyncListState
