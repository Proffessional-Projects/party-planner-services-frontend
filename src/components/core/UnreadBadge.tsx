import React from 'react'

import { cn } from '@/lib/utils'

interface UnreadBadgeProps {
  count: number
  className?: string
  maxCount?: number
}

const UnreadBadge: React.FC<UnreadBadgeProps> = ({
  count,
  className,
  maxCount = 99
}) => {
  if (count === 0) return null

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString()

  return (
    <div
      className={cn(
        'flex size-5 items-center justify-center rounded-full bg-red-500 text-[8px] font-medium text-white',
        className
      )}
    >
      {displayCount}
    </div>
  )
}

export default UnreadBadge
