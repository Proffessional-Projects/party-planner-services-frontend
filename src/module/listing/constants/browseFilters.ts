import React from 'react'
import {
  Grid,
  type LucideIcon,
  Music2,
  PackageOpen,
  Settings
} from 'lucide-react'

import strings from '@/locales/en.json'

import { SORT_OPTION } from '../../common/constants/common'
import type { DropdownOption } from '../../common/types'
import type { ListingFilters } from '../types'

import { DELIVERY_OPTION, LISTING_STATUS, LISTING_TYPE } from './enums'
import { PRICE_MAX, PRICE_MIN } from './listingCards'

const { listing, common, dashboard } = strings

export interface ListingTypeFilterOption {
  label: string
  value: LISTING_TYPE | null
  icon: LucideIcon
}

export const LISTING_TYPE_FILTER_OPTIONS: ListingTypeFilterOption[] = [
  { label: common.all, value: null, icon: Grid },
  {
    label: listing.filters.typeService,
    value: LISTING_TYPE.SERVICE,
    icon: Music2
  },
  {
    label: listing.filters.typeEquipment,
    value: LISTING_TYPE.EQUIPMENT,
    icon: Settings
  },
  {
    label: listing.filters.typePackage,
    value: LISTING_TYPE.PACKAGE,
    icon: PackageOpen
  }
]

export const LISTING_TYPE_FILTER_DROPDOWN_OPTIONS: DropdownOption[] =
  LISTING_TYPE_FILTER_OPTIONS.map((option) => ({
    label: option.label,
    value: option.value ?? 'ALL',
    icon: React.createElement(option.icon, { className: 'size-4' })
  }))

export const LISTING_SORT_OPTIONS = [
  {
    label: common.all,
    value: 'ALL'
  },
  {
    label: listing.filters.sortNewest,
    value: SORT_OPTION.NEWEST
  },
  {
    label: listing.filters.sortPriceLowToHigh,
    value: SORT_OPTION.PRICE_LOW_TO_HIGH
  },
  {
    label: listing.filters.sortPriceHighToLow,
    value: SORT_OPTION.PRICE_HIGH_TO_LOW
  }
  // {
  //   label: listing.filters.sortMostBooked,
  //   value: SORT_OPTION.MOST_BOOKED
  // }
  // {
  //   label: listing.filters.sortTopRated,
  //   value: SORT_OPTION.TOP_RATED
  // }
]

export const BROWSE_GEOLOCATION_OPTIONS = {
  enableHighAccuracy: false,
  timeout: 20000,
  maximumAge: 60000
}

export const BROWSE_FILTER_KEYS: Array<keyof ListingFilters> = [
  'address',
  'latitude',
  'longitude',
  'radius',
  'minPrice',
  'maxPrice',
  'minRating',
  'category',
  'deliveryOptions',
  'verifiedOnly'
]

export const BROWSE_FILTER_RADIUS_OPTIONS = [
  { label: listing.filters.radius.select, value: '' },
  { label: listing.filters.radius['5'], value: 5 },
  { label: listing.filters.radius['10'], value: 10 },
  { label: listing.filters.radius['25'], value: 25 },
  { label: listing.filters.radius['50'], value: 50 },
  { label: listing.filters.radius['100'], value: 100 }
]

export const BROWSE_FILTER_RATING_OPTIONS = [
  { label: listing.filters.rating.select, value: '' },
  { label: listing.filters.rating['4'], value: '4' },
  { label: listing.filters.rating['4.5'], value: '4.5' },
  { label: listing.filters.rating['5'], value: '5' }
]

export const BROWSE_FILTER_DELIVERY_OPTIONS = [
  { label: listing.filters.delivery.select, value: '' },
  {
    label: listing.filters.delivery.pickup,
    value: DELIVERY_OPTION.PICKUP
  },
  {
    label: listing.filters.delivery.delivery,
    value: DELIVERY_OPTION.DELIVERY
  },
  {
    label: listing.filters.delivery.both,
    value: DELIVERY_OPTION.PICKUP_AND_DELIVERY
  }
]

export const LISTING_STATUS_FILTER_OPTIONS: DropdownOption[] = [
  { label: common.all, value: 'ALL' },
  {
    label: dashboard.listingManagement.status.pending,
    value: LISTING_STATUS.PENDING
  },
  {
    label: dashboard.listingManagement.status.approved,
    value: LISTING_STATUS.APPROVED
  },
  {
    label: dashboard.listingManagement.status.suspended,
    value: LISTING_STATUS.SUSPENDED
  },
  {
    label: dashboard.listingManagement.status.rejected,
    value: LISTING_STATUS.REJECTED
  }
]

export const getDefaultBrowseFilters = (
  filters: Partial<ListingFilters>
): Partial<ListingFilters> => ({
  address: filters.address || '',
  latitude: filters.latitude,
  longitude: filters.longitude,
  radius: filters.radius,
  minPrice: filters.minPrice ?? PRICE_MIN,
  maxPrice: filters.maxPrice ?? PRICE_MAX,
  minRating: filters.minRating,
  category: filters.category || '',
  deliveryOptions: filters.deliveryOptions || '',
  verifiedOnly: filters.verifiedOnly ?? false
})

export const CLEARED_BROWSE_FILTERS: Partial<ListingFilters> = {
  address: '',
  latitude: undefined,
  longitude: undefined,
  radius: undefined,
  minPrice: PRICE_MIN,
  maxPrice: PRICE_MAX,
  minRating: undefined,
  category: '',
  deliveryOptions: '',
  verifiedOnly: false
}
