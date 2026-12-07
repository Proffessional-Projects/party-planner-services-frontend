import type { ReactNode } from 'react'

export interface Pagination {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface DropdownOption {
  label: string
  value: string | number | boolean
  icon?: ReactNode
}

export interface DropdownMenuItemShape {
  key: string | number | boolean
  label?: string
  icon?: ReactNode
  badge?: number
  onClick?: () => void
  isDestructive?: boolean
  disabled?: boolean
}

export type DropdownListItem = DropdownMenuItemShape & {
  option?: DropdownOption
  path?: string
}
