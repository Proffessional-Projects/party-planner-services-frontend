import type { ElementType, ReactNode } from 'react'

import { cn } from '@/lib/utils'

type TypographyProps = {
  variant?: 'heading' | 'title' | 'subtitle' | 'extraSmall' | 'verySmall'
  children: ReactNode
  className?: string
  tooltipText?: string
  isTranslated?: boolean
}

const Typography = ({
  variant,
  children,
  className,
  tooltipText
}: TypographyProps) => {
  let element = 'p'
  let baseClasses = ''

  switch (variant) {
    case 'heading':
      element = 'h1'
      baseClasses = 'text-3xl md:text-4xl xl:text-5xl font-bold'
      break
    case 'title':
      element = 'h2'
      baseClasses = 'text-xl md:text-2xl font-semibold'
      break
    case 'subtitle':
      element = 'h3'
      baseClasses = 'text-lg md:text-xl font-medium'
      break
    case 'extraSmall':
      element = 'p'
      baseClasses = 'text-xs md:text-sm'
      break
    case 'verySmall':
      element = 'p'
      baseClasses = 'text-xs'
      break
    default:
      element = 'p'
      baseClasses = 'text-sm md:text-base'
      break
  }

  const Tag = element as ElementType

  return (
    <Tag
      title={tooltipText}
      className={cn('break-words', baseClasses, className)}
    >
      {children}
    </Tag>
  )
}

export default Typography
