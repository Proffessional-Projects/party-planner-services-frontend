import { type ReactNode, useCallback, useMemo, useState } from 'react'
import { type FieldErrors } from 'react-hook-form'
import { ChevronDown } from 'lucide-react'

import Typography from '@/components/core/Typography'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { ALIGNMENT, SIDE_DIRECTION } from '@/module/common/constants/common'
import type {
  DropdownListItem,
  DropdownMenuItemShape,
  DropdownOption
} from '@/module/common/types'
import {
  getSelectedLabel,
  normalizeDropdownOptions
} from '@/module/common/utils/common'

const { common } = strings

interface SharedProps {
  header?: ReactNode
  align?: ALIGNMENT
  side?: SIDE_DIRECTION
  menuClassName?: string
  menuItemClassName?: string
}

interface DropdownProps extends SharedProps {
  variant?: 'select' | 'menu'
  name?: string
  title?: string
  placeholder?: string
  options: Array<DropdownOption | string> | DropdownMenuItemShape[]
  multiple?: boolean
  value?: DropdownOption['value'] | Array<DropdownOption['value']> | null
  onChange?: (
    value: DropdownOption['value'] | Array<DropdownOption['value']>
  ) => void
  prefixIcon?: ReactNode
  trigger?: ReactNode
  errors?: FieldErrors
  disabled?: boolean
  isRequired?: boolean
  titleClassName?: string
  triggerClassName?: string
  chevronClassName?: string
  selectedValueClassName?: string
}

const Dropdown = ({
  variant = 'select',
  align = ALIGNMENT.END,
  side = SIDE_DIRECTION.BOTTOM,
  menuClassName,
  menuItemClassName,
  header,
  name,
  title,
  titleClassName,
  options,
  multiple = false,
  value,
  onChange,
  placeholder,
  triggerClassName,
  disabled,
  isRequired,
  selectedValueClassName,
  chevronClassName,
  prefixIcon,
  errors,
  trigger
}: DropdownProps) => {
  const [open, setOpen] = useState(false)
  const isMenu = variant === 'menu'
  const isMultiSelect = !isMenu && multiple

  const singleValue = useMemo(() => {
    return Array.isArray(value) ? value[0] : value
  }, [value])

  const selectedValues = useMemo<Array<DropdownOption['value']>>(() => {
    if (!isMultiSelect) return []
    return Array.isArray(value)
      ? value.filter((v) => v !== null && v !== undefined)
      : []
  }, [isMultiSelect, value])

  // Build item list
  const items = useMemo<DropdownListItem[]>(() => {
    return normalizeDropdownOptions(options, isMenu)
  }, [isMenu, options])

  // Selected label
  const selectedLabel = useMemo(() => {
    if (isMultiSelect) {
      if (!selectedValues.length) return placeholder ?? common.select
      const [firstValue] = selectedValues
      const firstLabel =
        items.find((i) => i.option?.value === firstValue)?.option?.label ??
        String(firstValue)
      const remainingCount = selectedValues.length - 1

      return remainingCount > 0
        ? `${firstLabel} +${remainingCount}`
        : firstLabel
    }
    return getSelectedLabel(
      items,
      singleValue,
      placeholder,
      common.select,
      isMenu
    )
  }, [isMenu, isMultiSelect, items, placeholder, selectedValues, singleValue])

  // Handlers
  const handleItemSelect = useCallback(
    (item: DropdownListItem) => {
      if (item.disabled) return

      if (isMenu) {
        item.onClick?.()
      } else if (item.option) {
        if (isMultiSelect) {
          const next = new Set(selectedValues)
          if (next.has(item.option.value)) {
            next.delete(item.option.value)
          } else {
            next.add(item.option.value)
          }
          onChange?.(Array.from(next))
          return
        }

        onChange?.(item.option.value)
      }

      setOpen(false)
    },
    [isMenu, isMultiSelect, onChange, selectedValues]
  )

  // Render items
  const renderItems = () => {
    if (!items.length)
      return (
        <div className="flex items-center justify-center">
          <Typography
            variant="verySmall"
            className="text-center text-muted-foreground"
          >
            {common.noOptionsAvailable}
          </Typography>
        </div>
      )

    return items.map((item) => {
      const label = item.label ?? item.option?.label ?? ''
      const icon = item.icon ?? item.option?.icon
      const isSelected = Boolean(
        !isMenu &&
          item.option &&
          (isMultiSelect
            ? selectedValues.includes(item.option.value)
            : singleValue === item.option.value)
      )
      let rightAdornment: ReactNode = null

      if (isMultiSelect) {
        rightAdornment = (
          <span
            className={cn(
              'ml-auto text-xs font-semibold',
              isSelected ? 'text-party-charcoal' : 'text-transparent'
            )}
          >
            ✓
          </span>
        )
      } else if (item.badge) {
        rightAdornment = (
          <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-secondary text-xs font-medium text-primary">
            {item.badge}
          </span>
        )
      }

      return (
        <DropdownMenuItem
          key={String(item.key)}
          className={cn(
            'w-full cursor-pointer rounded-md hover:bg-accent',
            {
              'bg-accent': isSelected,
              'text-destructive': item.isDestructive
            },
            menuItemClassName
          )}
          onClick={(e) => {
            e.preventDefault()
            handleItemSelect(item)
          }}
        >
          <Typography
            variant="extraSmall"
            className="flex w-full items-center justify-between gap-3"
          >
            <span className="flex items-center">
              {icon && <span className="mr-2">{icon}</span>}
              {label}
            </span>
            {rightAdornment}
          </Typography>
        </DropdownMenuItem>
      )
    })
  }

  // Render trigger (select or menu)
  const renderTrigger = () => {
    if (isMenu && trigger)
      return <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>

    if (!isMenu)
      return (
        <div className="relative w-full">
          {prefixIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-3 z-10 flex items-center">
              {prefixIcon}
            </div>
          )}

          <DropdownMenuTrigger
            disabled={disabled}
            className={cn(
              'flex h-10 w-full items-center justify-between rounded-xl border border-gray-300 bg-white p-2 text-xs shadow-sm transition-all hover:bg-accent focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 md:text-sm',
              {
                'pl-10': prefixIcon
              },
              triggerClassName
            )}
          >
            <Typography
              className={cn(
                '3xl:text-base md:text-sm',
                {
                  'text-gray-400': isMultiSelect
                    ? selectedValues.length === 0
                    : !value
                },
                selectedValueClassName
              )}
            >
              {selectedLabel}
            </Typography>

            <ChevronDown
              className={cn(
                'ml-2 size-3 text-foreground md:size-4',
                chevronClassName
              )}
            />
          </DropdownMenuTrigger>
        </div>
      )

    return null
  }

  // Component render
  return (
    <div className="w-full">
      {!isMenu && title && (
        <Typography variant="extraSmall" className={cn('mb-1', titleClassName)}>
          {title} {isRequired && <span className="text-red-500">*</span>}
        </Typography>
      )}

      <DropdownMenu open={open} onOpenChange={setOpen}>
        {renderTrigger()}

        <DropdownMenuContent
          align={align}
          side={side}
          className={cn(
            'z-[100] max-h-[200px] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto rounded-lg bg-white p-2',
            menuClassName
          )}
        >
          {header}
          {renderItems()}
        </DropdownMenuContent>
      </DropdownMenu>

      {name && errors?.[name]?.message && (
        <Typography variant="verySmall" className="mt-1 text-destructive">
          {String(errors[name]?.message)}
        </Typography>
      )}
    </div>
  )
}

export default Dropdown
