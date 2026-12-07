import strings from '@/locales/en.json'

import type { DropdownOption } from '../common/types'

const { dashboard } = strings

// User Status Enum
export enum USER_STATUS {
  PENDING = 'PENDING',
  UNAPPROVED = 'UNAPPROVED',
  VERIFIED = 'VERIFIED',
  SUSPENDED = 'SUSPENDED',
  REJECTED = 'REJECTED'
}

export const USER_STATUS_OPTIONS = [
  { label: dashboard.userManagement.filters.allStatus, value: 'ALL' },
  {
    label: dashboard.userManagement.filters.unapproved,
    value: USER_STATUS.UNAPPROVED
  },
  {
    label: dashboard.userManagement.filters.verified,
    value: USER_STATUS.VERIFIED
  },
  {
    label: dashboard.userManagement.filters.suspended,
    value: USER_STATUS.SUSPENDED
  },
  {
    label: dashboard.userManagement.filters.rejected,
    value: USER_STATUS.REJECTED
  }
]

export const USER_AVAILABILITY_OPTIONS: DropdownOption[] = [
  { label: dashboard.userManagement.filters.allAvailability, value: 'ALL' },
  {
    label: dashboard.userManagement.filters.available,
    value: 'true'
  },
  {
    label: dashboard.userManagement.filters.unavailable,
    value: 'false'
  }
]
