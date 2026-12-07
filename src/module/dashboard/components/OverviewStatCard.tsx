import type { ReactNode } from 'react'

import Typography from '@/components/core/Typography'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export interface OverviewStatCardProps {
  label: ReactNode
  value: ReactNode
  helperText?: ReactNode
  icon?: ReactNode
  className?: string
  isLoading?: boolean
}

export const OverviewStatCard = ({
  label,
  value,
  helperText,
  icon,
  className,
  isLoading = false
}: OverviewStatCardProps) => {
  return (
    <div
      className={cn(
        'flex flex-col justify-between rounded-2xl border bg-white p-5 text-left shadow-sm',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Typography className="text-muted-foreground">{label}</Typography>
        {icon ? (
          <span className="text-party-gray [&_svg]:size-5">{icon}</span>
        ) : null}
      </div>
      {isLoading ? (
        <Skeleton className="mt-3 h-7 w-24 bg-gray-300" />
      ) : (
        <Typography
          variant="title"
          className="mt-3 font-semibold text-party-charcoal"
        >
          {value}
        </Typography>
      )}
      {helperText ? (
        <Typography variant="verySmall" className="mt-2 text-party-gray">
          {helperText}
        </Typography>
      ) : null}
    </div>
  )
}

export default OverviewStatCard
