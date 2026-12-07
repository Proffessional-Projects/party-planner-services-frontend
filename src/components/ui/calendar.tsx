import * as React from 'react'
import { DayButton, DayPicker, getDefaultClassNames } from 'react-day-picker'
import dayjs from 'dayjs'
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from 'lucide-react'

import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface CalendarContextValue {
  dayCountsByDateKey?: Record<string, number>
}

const CalendarContext = React.createContext<CalendarContextValue>({})

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  buttonVariant = 'ghost',
  formatters,
  components,
  dayCountsByDateKey,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>['variant']
  dayCountsByDateKey?: Record<string, number>
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <CalendarContext.Provider value={{ dayCountsByDateKey }}>
      <DayPicker
        showOutsideDays={showOutsideDays}
        className={cn(
          'group/calendar bg-background p-3 [--cell-size:2rem] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent',
          String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
          String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
          className
        )}
        captionLayout={captionLayout}
        formatters={{
          formatMonthDropdown: (date) => dayjs(date).format('MMM'),
          ...formatters
        }}
        classNames={{
          root: cn('w-fit', defaultClassNames.root),
          months: cn(
            'relative flex flex-col gap-4 md:flex-row',
            defaultClassNames.months
          ),
          month: cn('flex w-full flex-col gap-4', defaultClassNames.month),
          nav: cn(
            'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
            defaultClassNames.nav
          ),
          button_previous: cn(
            buttonVariants({ variant: buttonVariant }),
            'h-[--cell-size] w-[--cell-size] select-none p-0 aria-disabled:opacity-50',
            defaultClassNames.button_previous
          ),
          button_next: cn(
            buttonVariants({ variant: buttonVariant }),
            'h-[--cell-size] w-[--cell-size] select-none p-0 aria-disabled:opacity-50',
            defaultClassNames.button_next
          ),
          month_caption: cn(
            'flex h-[--cell-size] w-full items-center justify-center px-[--cell-size]',
            defaultClassNames.month_caption
          ),
          dropdowns: cn(
            'flex h-[--cell-size] w-full items-center justify-center gap-1.5 text-sm font-medium',
            defaultClassNames.dropdowns
          ),
          dropdown_root: cn(
            'has-focus:border-ring border-input shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] relative rounded-md border',
            defaultClassNames.dropdown_root
          ),
          dropdown: cn(
            'bg-popover absolute inset-0 opacity-0',
            defaultClassNames.dropdown
          ),
          caption_label: cn(
            'select-none font-medium text-sm md:text-base xl:text-lg',
            captionLayout !== 'label'
              ? '[&>svg]:text-muted-foreground flex h-8 items-center gap-1 rounded-md pl-2 pr-1 [&>svg]:size-3.5'
              : '',
            defaultClassNames.caption_label
          ),
          table: 'w-full border-collapse',
          weekdays: cn('flex', defaultClassNames.weekdays),
          weekday: cn(
            'text-muted-foreground flex-1 select-none rounded-md text-[0.8rem] font-normal',
            defaultClassNames.weekday
          ),
          week: cn('mt-2 flex w-full gap-2', defaultClassNames.week),
          week_number_header: cn(
            'w-[--cell-size] select-none',
            defaultClassNames.week_number_header
          ),
          week_number: cn(
            'text-muted-foreground select-none text-[0.8rem]',
            defaultClassNames.week_number
          ),
          day: cn(
            'group/day relative aspect-square size-full select-none p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-md [&:last-child[data-selected=true]_button]:rounded-r-md',
            defaultClassNames.day
          ),
          range_start: cn(
            'bg-accent rounded-l-md',
            defaultClassNames.range_start
          ),
          range_middle: cn('rounded-none', defaultClassNames.range_middle),
          range_end: cn('bg-accent rounded-r-md', defaultClassNames.range_end),
          today: cn(
            'bg-accent text-accent-foreground rounded-xl data-[selected=true]:rounded-none',
            defaultClassNames.today
          ),
          outside: cn(
            'text-muted-foreground aria-selected:text-muted-foreground',
            defaultClassNames.outside
          ),
          disabled: cn(
            'text-muted-foreground opacity-50',
            defaultClassNames.disabled
          ),
          hidden: cn('invisible', defaultClassNames.hidden),
          ...classNames
        }}
        components={{
          Root: ({ className, rootRef, ...props }) => (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          ),
          Chevron: ({ className, orientation, ...props }) => {
            if (orientation === 'left')
              return (
                <ChevronLeftIcon
                  className={cn('size-4', className)}
                  {...props}
                />
              )
            if (orientation === 'right')
              return (
                <ChevronRightIcon
                  className={cn('size-4', className)}
                  {...props}
                />
              )
            return (
              <ChevronDownIcon className={cn('size-4', className)} {...props} />
            )
          },
          DayButton: CalendarDayButton,
          WeekNumber: ({ children, ...props }) => (
            <td {...props}>
              <div className="flex size-[--cell-size] items-center justify-center text-center">
                {children}
              </div>
            </td>
          ),
          ...components
        }}
        {...props}
      />
    </CalendarContext.Provider>
  )
}

type CalendarDayButtonProps = React.ComponentProps<typeof DayButton> & {
  modifiers: React.ComponentProps<typeof DayButton>['modifiers'] & {
    hasSession?: boolean
  }
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: CalendarDayButtonProps) {
  const defaultClassNames = getDefaultClassNames()
  const { dayCountsByDateKey } = React.useContext(CalendarContext)

  const dateKey = React.useMemo(() => {
    if (!day?.date) return undefined
    return dayjs(day.date).format('YYYY-MM-DD')
  }, [day?.date])

  const dayCount =
    dateKey && dayCountsByDateKey ? (dayCountsByDateKey[dateKey] ?? 0) : 0

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={dayjs(day.date).format('YYYY-MM-DD')}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        'flex aspect-square h-auto w-full min-w-[--cell-size] flex-col items-center justify-center gap-1 rounded-xl font-normal leading-none group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 [&>span]:text-xs [&>span]:opacity-70',
        // Disabled/outside/today are normally styled by react-day-picker's default CSS,
        // but we render a custom button so we must reflect those states here.
        modifiers.disabled && 'pointer-events-none opacity-50',
        modifiers.outside && 'text-muted-foreground opacity-50',
        // Preserve the previous "today" look (accent + rounded-xl) when it's not selected.
        modifiers.today &&
          !modifiers.selected &&
          'rounded-xl bg-accent text-accent-foreground',
        // Selection styles (single + range)
        modifiers.selected &&
          'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
        modifiers.range_middle &&
          'rounded-none bg-primary/15 text-foreground hover:bg-primary/20 hover:text-foreground',
        modifiers.range_start && 'rounded-l-xl',
        modifiers.range_end && 'rounded-r-xl',
        defaultClassNames.day,
        className
      )}
      {...props}
    >
      {dayCount > 0 && (
        <span
          className={cn(
            'mb-0.5 flex size-5 items-center justify-center rounded-full bg-party-charcoal !text-[9px] font-semibold text-white',
            modifiers.selected && 'bg-white text-party-charcoal'
          )}
        >
          {dayCount > 99 ? '99+' : dayCount}
        </span>
      )}
      <span>{dayjs(day.date).date()}</span>
    </Button>
  )
}

export { Calendar, CalendarDayButton }
