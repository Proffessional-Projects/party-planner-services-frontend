import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Typography from '@/components/core/Typography'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { ALIGNMENT, SIDE_DIRECTION } from '@/module/common/constants/common'
import type { DropdownListItem } from '@/module/common/types'

interface UserMenuDropdownProps {
  trigger: React.ReactNode
  items: DropdownListItem[]
  align?: ALIGNMENT
  side?: SIDE_DIRECTION
  contentClassName?: string
  itemClassName?: string
  header?: React.ReactNode
}

export function UserMenuDropdown({
  trigger,
  items,
  align = ALIGNMENT.END,
  side = SIDE_DIRECTION.BOTTOM,
  contentClassName,
  itemClassName,
  header
}: UserMenuDropdownProps) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const handleItemClick = (item: DropdownListItem) => {
    if (item.disabled) return

    // Handle navigation if path is provided
    if (item.path) {
      navigate(item.path)
    }

    // Handle custom onClick if provided
    item.onClick?.()
    setOpen(false)
  }

  const renderMenuItem = (item: DropdownListItem) => (
    <DropdownMenuItem
      key={String(item.key)}
      onClick={() => handleItemClick(item)}
      disabled={item.disabled}
      className={cn(
        'px-2 focus:outline-none focus:ring-0 md:hover:bg-pastel-blue/40',
        item.isDestructive && 'text-destructive hover:text-destructive',
        itemClassName
      )}
    >
      {item.icon && <span className="mr-2">{item.icon}</span>}
      <Typography variant="extraSmall" className="flex-1 text-left">
        {item.label}
      </Typography>
      {item.badge && item.badge > 0 && (
        <Typography
          variant="extraSmall"
          className="ml-auto flex size-5 items-center justify-center rounded-full bg-secondary !text-xs"
        >
          {item.badge}
        </Typography>
      )}
    </DropdownMenuItem>
  )

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild className="focus:ring-0">
        {trigger}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        side={side}
        className={cn(
          'w-48 rounded-md bg-white p-2 shadow-lg sm:w-60',
          contentClassName
        )}
      >
        {header && <div className="px-2">{header}</div>}

        {items.map(renderMenuItem)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
