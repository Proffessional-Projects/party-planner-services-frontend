import type { CountryData } from 'react-phone-input-2'

import type {
  DropdownListItem,
  DropdownMenuItemShape,
  DropdownOption
} from '@/module/common/types'

export const getLocalStorageItem = <T>(key: string): T | null => {
  const item = localStorage.getItem(key)
  return item ? JSON.parse(item) : null
}

/**
 * Normalize a field that may come back as a single value or an array into an array.
 * Useful for API shapes like `string | string[]` (e.g. categories/tags/ids).
 */
export const normalizeArrayField = <T>(
  value: T | T[] | null | undefined,
  options?: { removeNullish?: boolean; removeFalsy?: boolean }
): T[] => {
  let arr: T[]
  if (Array.isArray(value)) {
    arr = value
  } else if (value != null) {
    arr = [value]
  } else {
    arr = []
  }

  const withoutNullish =
    options?.removeNullish === false
      ? arr
      : arr.filter((v): v is T => v != null)

  if (options?.removeFalsy) {
    // NOTE: removes values like "", 0, false. Opt-in only.
    return withoutNullish.filter(Boolean)
  }

  return withoutNullish
}

export const setLocalStorageItem = <T>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value))
}

export const removeLocalStorageItem = (key: string) => {
  localStorage.removeItem(key)
}

export const getUserInitials = (fullName?: string | null): string => {
  if (!fullName) return 'U'
  const nameArray = fullName.split(' ')
  const initials = nameArray.map((name) => name.charAt(0)).join('')
  return initials.toUpperCase()
}

// Type guards
const isMenuItemShape = (
  item: DropdownOption | string | DropdownMenuItemShape
): item is DropdownMenuItemShape => {
  return (
    typeof item === 'object' &&
    item !== null &&
    'key' in item &&
    !('value' in item)
  )
}

const isSelectOption = (
  item: DropdownOption | string | DropdownMenuItemShape
): item is DropdownOption | string => {
  return (
    typeof item === 'string' || (typeof item === 'object' && 'value' in item)
  )
}

const normalizeSelectOption = (
  opt: DropdownOption | string,
  index: number
): DropdownListItem => {
  const normalized = typeof opt === 'string' ? { label: opt, value: opt } : opt

  return {
    key: normalized.value ?? `option-${index}`,
    option: normalized
  }
}

const normalizeMenuItem = (
  menuItem: DropdownMenuItemShape
): DropdownListItem => ({
  ...menuItem,
  option: undefined
})

export const normalizeDropdownOptions = (
  options: Array<DropdownOption | string> | DropdownMenuItemShape[],
  isMenu: boolean
): DropdownListItem[] => {
  if (!options) return []

  if (isMenu) {
    return options.filter(isMenuItemShape).map(normalizeMenuItem)
  }

  return options.filter(isSelectOption).map(normalizeSelectOption)
}

export const getSelectedLabel = (
  items: DropdownListItem[],
  value: DropdownOption['value'] | null | undefined,
  placeholder?: string,
  fallback: string = 'Select',
  isMenu: boolean = false
): string | undefined => {
  if (isMenu) return undefined
  const match = items.find((item) => item.option?.value === value)
  return match?.label ?? match?.option?.label ?? placeholder ?? fallback
}

export const validatePhoneNumber = (
  phone: string,
  country?: CountryData
): boolean => {
  if (!phone) return false

  if (!country) return true

  // Ensure we have a usable format and dial code
  if (!country.format || !country.dialCode) return true

  const formatLength = country.format.replace(/[^.]/g, '').length
  const normalizedPhone = phone.startsWith('+') ? phone : `+${phone}`
  const isValid =
    normalizedPhone.length === formatLength + 1 &&
    normalizedPhone.startsWith(`+${country.dialCode}`)

  return isValid
}
