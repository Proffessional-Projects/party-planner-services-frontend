import type { ReactNode } from 'react'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion'
import { cn } from '@/lib/utils'

export interface InfoAccordionItem {
  value: string
  trigger: ReactNode
  content: ReactNode
}

interface InfoAccordionProps {
  items: InfoAccordionItem[]
  className?: string
  itemClassName?: string
  triggerClassName?: string
  contentClassName?: string
}

const DEFAULT_ITEM_CLASS =
  'rounded-xl border border-white/20 px-4 backdrop-blur-sm md:px-6'
const DEFAULT_TRIGGER_CLASS =
  'py-4 text-left font-poppins text-lg font-semibold text-primary hover:no-underline'
const DEFAULT_CONTENT_CLASS =
  'pb-4 font-inter leading-relaxed text-muted-foreground'

export const InfoAccordion = ({
  items,
  className,
  itemClassName,
  triggerClassName,
  contentClassName
}: InfoAccordionProps) => {
  return (
    <Accordion type="single" collapsible className={cn('space-y-4', className)}>
      {items.map((item) => (
        <AccordionItem
          key={item.value}
          value={item.value}
          className={cn(DEFAULT_ITEM_CLASS, itemClassName)}
        >
          <AccordionTrigger
            className={cn(DEFAULT_TRIGGER_CLASS, triggerClassName)}
          >
            {item.trigger}
          </AccordionTrigger>
          <AccordionContent
            className={cn(DEFAULT_CONTENT_CLASS, contentClassName)}
          >
            {item.content}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
