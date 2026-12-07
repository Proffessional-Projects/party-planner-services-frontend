import {
  STATUS_PARAM,
  StatusBadgeVariant,
  TAB_PARAM,
  USER_ROLE
} from '../common/constants/common'
import { DISPUTE_STATUS } from '../dispute/constants'
import { LISTING_STATUS } from '../listing/constants/enums'

import { USER_STATUS } from './constant'
import type { UserFilters } from './types'

export interface BuildUserFiltersParams {
  page: number
  limit: number
  filter?: USER_ROLE
  search?: string
  status?: string
  isAvailableVendor?: boolean
}

export const buildUserFilters = (
  params: BuildUserFiltersParams
): UserFilters => {
  const filters: UserFilters = {
    page: params.page,
    limit: params.limit
  }

  if (params.filter) {
    filters.filter = params.filter
  }

  if (params.search) {
    filters.search = params.search
  }

  if (params.status && params.status !== 'ALL') {
    filters.status = params.status as UserFilters['status']
  }

  if (params.isAvailableVendor) {
    filters.isAvailableVendor = params.isAvailableVendor
  }

  return filters
}

export const getStatusBadgeVariantAdmin = (
  status: string
): StatusBadgeVariant => {
  switch (status) {
    case USER_STATUS.VERIFIED:
      return StatusBadgeVariant.Emerald
    case USER_STATUS.REJECTED:
      return StatusBadgeVariant.Red
    case USER_STATUS.SUSPENDED:
      return StatusBadgeVariant.Red
    // case USER_STATUS.PENDING:
    case USER_STATUS.UNAPPROVED:
      return StatusBadgeVariant.Amber
    default:
      return StatusBadgeVariant.Blue
  }
}

export const getInitialTabFromSearch = (): 'customer' | 'vendor' => {
  if (typeof window === 'undefined') return 'customer'
  const params = new URLSearchParams(window.location.search)
  const t = params.get(TAB_PARAM)
  return t === 'vendor' ? 'vendor' : 'customer'
}

export const getInitialUserStatusFromSearch = (): USER_STATUS | 'ALL' => {
  if (typeof window === 'undefined') return 'ALL'
  const params = new URLSearchParams(window.location.search)
  const s = params.get(STATUS_PARAM)
  return s && Object.values(USER_STATUS).includes(s as USER_STATUS)
    ? (s as USER_STATUS)
    : 'ALL'
}

export const getInitialListingStatusFromSearch = (): LISTING_STATUS | 'ALL' => {
  if (typeof window === 'undefined') return 'ALL'
  const params = new URLSearchParams(window.location.search)
  const s = params.get(STATUS_PARAM)
  return s && Object.values(LISTING_STATUS).includes(s as LISTING_STATUS)
    ? (s as LISTING_STATUS)
    : 'ALL'
}

export const getInitialDisputeStatusFromSearch = (): DISPUTE_STATUS | 'all' => {
  if (typeof window === 'undefined') return 'all'
  const params = new URLSearchParams(window.location.search)
  const s = params.get(STATUS_PARAM)
  return s && Object.values(DISPUTE_STATUS).includes(s as DISPUTE_STATUS)
    ? (s as DISPUTE_STATUS)
    : 'all'
}
