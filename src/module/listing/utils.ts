import type { ComponentType } from 'react'
import { MapPin, Package, ShoppingCart, Truck } from 'lucide-react'

import strings from '@/locales/en.json'
import { StatusBadgeVariant } from '@/module/common/constants/common'
import {
  DELIVERY_OPTION,
  LISTING_STATUS,
  LISTING_TYPE,
  RATE_TYPE
} from '@/module/listing/constants/enums'
import type {
  CreateListingDto,
  CreateListingPayload,
  CreateListingResponse,
  EquipmentPricingFields,
  ListingFilters
} from '@/module/listing/types'
import type { FOLDER_NAME } from '@/module/media/constant'
import type {
  BulkPresignDownloadRequest,
  PresignDownloadRequest
} from '@/module/media/types'

import { getDefaultBrowseFilters } from './constants/browseFilters'
import {
  EQUIPMENT_PER_ITEM_KEYS,
  EQUIPMENT_PRICE_MAPPINGS
} from './constants/equipmentPricing'
import { PRICE_MAX, PRICE_MIN } from './constants/listingCards'
import { PER_HEAD_EQUIPMENT_CATEGORIES } from './constants/rateRules'
import type { CreateListingApiRateType } from './types'

const { listing, browsePage } = strings

export const buildBrowseQueryFilters = (params: {
  page: number
  limit: number
  listingType?: ListingFilters['listingType']
  search?: string
  sort?: ListingFilters['sort']
  filters: Partial<ListingFilters>
  userId?: string
  status?: LISTING_STATUS
}): ListingFilters => {
  const { page, limit, listingType, search, sort, filters, userId, status } =
    params

  const hasRadiusFilter = filters.radius !== undefined
  const hasCoordinates =
    filters.latitude !== undefined && filters.longitude !== undefined

  return {
    page,
    limit,
    listingType,
    search,
    sort,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    minRating: filters.minRating,
    // Don't include address if radius filter is active (radius filtering uses coordinates)
    address: hasRadiusFilter ? undefined : filters.address,
    category: filters.category,
    deliveryOptions: filters.deliveryOptions,
    verifiedOnly: filters.verifiedOnly ? true : undefined,
    radius: hasRadiusFilter ? filters.radius : undefined,
    latitude: hasRadiusFilter && hasCoordinates ? filters.latitude : undefined,
    longitude:
      hasRadiusFilter && hasCoordinates ? filters.longitude : undefined,
    status,
    userId: userId ?? undefined
  }
}

export const countActiveBrowseAppliedFilters = (
  filters: Partial<ListingFilters>
): number => {
  let count = 0

  if (filters.address) count += 1
  if (filters.category) count += 1
  if (filters.deliveryOptions) count += 1
  if (filters.minPrice !== undefined) count += 1
  if (filters.maxPrice !== undefined) count += 1
  if (filters.minRating !== undefined) count += 1
  if (filters.verifiedOnly === true) count += 1
  if (filters.status) count += 1

  const hasRadiusFilter =
    filters.radius !== undefined &&
    filters.latitude !== undefined &&
    filters.longitude !== undefined
  if (hasRadiusFilter) count += 1

  return count
}

export const getUpdatedPriceRange = (
  current: Partial<ListingFilters>,
  min: number,
  max: number
): Partial<ListingFilters> => {
  return {
    ...current,
    minPrice: min,
    maxPrice: max
  }
}

export const getUpdatedMinPriceFromInput = (
  current: Partial<ListingFilters>,
  value: string
): Partial<ListingFilters> => {
  // Allow empty input during typing
  if (value === '' || value === null || value === undefined) {
    return {
      ...current,
      minPrice: undefined
    }
  }

  const numValue = Number(value)

  // If not a valid number, keep current value
  if (isNaN(numValue)) {
    return current
  }

  // During typing, only ensure it's >= PRICE_MIN
  // Don't clamp to maxPrice yet - that will happen on blur or when applying filters
  const clampedMin = Math.max(numValue, PRICE_MIN)

  return {
    ...current,
    minPrice: clampedMin
  }
}

export const validatePriceRange = (
  minPrice: number | undefined,
  maxPrice: number | undefined,
  errorMessage?: string
): string | null => {
  if (minPrice === undefined || maxPrice === undefined) {
    return null
  }

  const min = minPrice ?? PRICE_MIN
  const max = maxPrice ?? PRICE_MAX

  if (max < min) {
    return errorMessage || 'Maximum price must be greater than minimum price'
  }

  return null
}

export const getUpdatedMaxPriceFromInput = (
  current: Partial<ListingFilters>,
  value: string
): Partial<ListingFilters> => {
  // Allow empty input during typing
  if (value === '' || value === null || value === undefined) {
    return {
      ...current,
      maxPrice: undefined
    }
  }

  const numValue = Number(value)

  // If not a valid number, keep current value
  if (isNaN(numValue)) {
    return current
  }

  // Allow values greater than PRICE_MAX (2000+)
  // Only ensure it's >= PRICE_MIN
  const clampedMax = Math.max(numValue, PRICE_MIN)

  return {
    ...current,
    maxPrice: clampedMax
  }
}

export const getUpdatedMaxPriceFromInputWithValidation = (
  current: Partial<ListingFilters>,
  value: string,
  errorMessage?: string
): { filters: Partial<ListingFilters>; error: string | null } => {
  const updated = getUpdatedMaxPriceFromInput(current, value)

  // Validate in real-time
  const min = updated.minPrice ?? PRICE_MIN
  const max = updated.maxPrice

  const error =
    max !== undefined && max < min && value !== '' && !isNaN(Number(value))
      ? validatePriceRange(updated.minPrice, updated.maxPrice, errorMessage)
      : null

  return { filters: updated, error }
}

export const buildBrowseFiltersToApply = (
  localFilters: Partial<ListingFilters>
): Partial<ListingFilters> => {
  const hasRadiusFilter = localFilters.radius !== undefined
  const hasCoordinates =
    localFilters.latitude !== undefined && localFilters.longitude !== undefined

  return {
    // Don't include address if radius filter is active (radius filtering uses coordinates)
    address: hasRadiusFilter ? undefined : localFilters.address || undefined,
    latitude:
      hasRadiusFilter && hasCoordinates ? localFilters.latitude : undefined,
    longitude:
      hasRadiusFilter && hasCoordinates ? localFilters.longitude : undefined,
    radius: hasRadiusFilter ? localFilters.radius : undefined,
    minPrice:
      localFilters.minPrice !== undefined && localFilters.minPrice !== PRICE_MIN
        ? localFilters.minPrice
        : undefined,
    maxPrice:
      localFilters.maxPrice !== undefined &&
      (localFilters.maxPrice > PRICE_MAX || localFilters.maxPrice !== PRICE_MAX)
        ? localFilters.maxPrice
        : undefined,
    minRating: localFilters.minRating,
    category: localFilters.category || undefined,
    deliveryOptions: localFilters.deliveryOptions || undefined,
    verifiedOnly: localFilters.verifiedOnly ? true : undefined
  }
}

export const hasActiveBrowseFilters = (
  localFilters: Partial<ListingFilters>
): boolean => {
  return (
    Boolean(localFilters.address && localFilters.address !== '') ||
    localFilters.radius !== undefined ||
    (localFilters.minPrice !== undefined &&
      localFilters.minPrice !== PRICE_MIN) ||
    (localFilters.maxPrice !== undefined &&
      localFilters.maxPrice !== PRICE_MAX) ||
    localFilters.minRating !== undefined ||
    Boolean(localFilters.category && localFilters.category !== '') ||
    Boolean(
      localFilters.deliveryOptions && localFilters.deliveryOptions !== ''
    ) ||
    localFilters.verifiedOnly === true
  )
}

export const hasUnsavedBrowseFilters = (
  appliedFilters: Partial<ListingFilters>,
  localFilters: Partial<ListingFilters>
): boolean => {
  const currentApplied = getDefaultBrowseFilters(appliedFilters)

  return (
    currentApplied.address !== (localFilters.address || '') ||
    (currentApplied.radius ?? undefined) !==
      (localFilters.radius ?? undefined) ||
    (currentApplied.latitude ?? undefined) !==
      (localFilters.latitude ?? undefined) ||
    (currentApplied.longitude ?? undefined) !==
      (localFilters.longitude ?? undefined) ||
    currentApplied.minPrice !== (localFilters.minPrice ?? PRICE_MIN) ||
    currentApplied.maxPrice !== (localFilters.maxPrice ?? PRICE_MAX) ||
    currentApplied.minRating !== localFilters.minRating ||
    currentApplied.category !== (localFilters.category || '') ||
    currentApplied.deliveryOptions !== (localFilters.deliveryOptions || '') ||
    currentApplied.verifiedOnly !== (localFilters.verifiedOnly ?? false) ||
    currentApplied.status !== localFilters.status
  )
}

const toFiniteNumberOrUndefined = (value: unknown): number | undefined => {
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

const buildPerHeadPrices = (
  values: CreateListingPayload
): Record<string, number> => {
  const result: Record<string, number> = {}

  const lastCategory = values.category?.[values.category.length - 1]

  const singlePerHead = toFiniteNumberOrUndefined(values.pricePerHead)
  if (singlePerHead !== undefined) {
    result[lastCategory ?? RATE_TYPE.PERHEAD] = singlePerHead
  }

  // Equipment per-item pricing (map UI fields -> API perHeadPrices record)
  const mappings: Array<[key: string, value: unknown]> = [
    ['table', values.pricePerTable],
    ['chair', values.pricePerSeating],
    ['tableLinens', values.pricePerTableLinens],
    ['personLinens', values.pricePerPersonLinens],
    ['tent', values.pricePerTent],
    ['canopy', values.pricePerCanopy],
    ['speaker', values.pricePerSpeaker],
    ['microphone', values.pricePerMicrophone],
    ['stage', values.pricePerStage],
    ['flooring', values.pricePerFlooring]
  ]

  for (const [key, raw] of mappings) {
    const n = toFiniteNumberOrUndefined(raw)
    if (n !== undefined) {
      result[key] = n
    }
  }

  return result
}

export const buildCreateListingPayload = (
  values: CreateListingPayload,
  imageMediaFiles: PresignDownloadRequest[]
): CreateListingDto => {
  const latitude = values.location?.latitude ?? 0
  const longitude = values.location?.longitude ?? 0

  const uiRateType = values.rateType
  const perHeadPrices = buildPerHeadPrices(values)

  let inferredRateType: CreateListingApiRateType = RATE_TYPE.PERHOUR
  if (
    uiRateType === RATE_TYPE.FIXED ||
    uiRateType === RATE_TYPE.PERHEAD ||
    uiRateType === RATE_TYPE.PERHOUR
  ) {
    inferredRateType = uiRateType
  } else if (Object.keys(perHeadPrices).length > 0) {
    inferredRateType = RATE_TYPE.PERHEAD
  } else if (toFiniteNumberOrUndefined(values.fixedPrice) !== undefined) {
    inferredRateType = RATE_TYPE.FIXED
  } else if ((toFiniteNumberOrUndefined(values.rate) ?? 0) > 0) {
    // Backwards-compat for existing listings that store fixed pricing in `rate`
    inferredRateType = RATE_TYPE.FIXED
  }

  const base: CreateListingDto = {
    listingType: values.listingType,
    title: values.title,
    category: values.category,
    description: values.description,
    deliveryOptions: values.deliveryOptions,
    location: {
      address: values.location?.address ?? '',
      latitude,
      longitude
    },
    images: imageMediaFiles,
    rateType: inferredRateType
  }

  if (inferredRateType === RATE_TYPE.PERHOUR) {
    base.minimumHours = Number(values.minimumHours)
    base.maximumHours = Number(values.maximumHours)
    base.rate = Number(values.pricePerHour ?? values.rate ?? 0)
  } else if (inferredRateType === RATE_TYPE.FIXED) {
    base.rate = Number(values.fixedPrice ?? values.rate ?? 0)
  } else if (inferredRateType === RATE_TYPE.PERHEAD) {
    base.perHeadPrices = perHeadPrices
  }

  return base
}

export const getModalTitle = (type: LISTING_TYPE | null): string => {
  if (type === LISTING_TYPE.SERVICE) {
    return listing.form.createServiceTitle
  }
  if (type === LISTING_TYPE.EQUIPMENT) {
    return listing.form.createEquipmentTitle
  }
  if (type === LISTING_TYPE.PACKAGE) {
    return listing.form.createPackageTitle
  }
  return listing.form.createGenericTitle
}

export const getStatusBadgeVariant = (
  listingType: string
): StatusBadgeVariant => {
  switch (listingType) {
    case LISTING_TYPE.SERVICE:
      return StatusBadgeVariant.Blue
    case LISTING_TYPE.EQUIPMENT:
      return StatusBadgeVariant.Purple
    case LISTING_TYPE.PACKAGE:
      return StatusBadgeVariant.Emerald
    default:
      return StatusBadgeVariant.Sky
  }
}

export const formatRateType = (rateType: string): string => {
  const { listing } = strings

  switch (rateType) {
    case RATE_TYPE.PERHOUR:
      return listing.form.rateType.options.hourlyRate
    case RATE_TYPE.PERHEAD:
      return listing.form.rateType.options.perHeadRate
    case RATE_TYPE.FIXED:
      return listing.form.rateType.options.fixedRate
    default:
      return rateType.charAt(0).toUpperCase() + rateType.slice(1)
  }
}

export interface FormattedRateDisplay {
  label: string
  price: number
}

/**
 * Formats rate display for listing columns
 * Returns array of formatted rates (multiple for equipment per-item pricing)
 */
export const formatListingRateDisplay = (
  listing: CreateListingResponse
): FormattedRateDisplay[] => {
  const { listing: listingStrings } = strings

  // Normalize perHeadPrices similar to BookingModal
  const normalizedPerHeadPrices: Record<string, number> = listing.perHeadPrices
    ? { ...listing.perHeadPrices }
    : {}

  // Backwards-compat fallback
  if (Object.keys(normalizedPerHeadPrices).length === 0) {
    const fallback: Record<string, number> = {}
    const pairs: Array<[string, unknown]> = [
      ['table', listing.pricePerTable],
      ['chair', listing.pricePerSeating],
      ['tableLinens', listing.pricePerTableLinens],
      ['personLinens', listing.pricePerPersonLinens],
      ['tent', listing.pricePerTent],
      ['canopy', listing.pricePerCanopy],
      ['speaker', listing.pricePerSpeaker],
      ['microphone', listing.pricePerMicrophone],
      ['stage', listing.pricePerStage],
      ['flooring', listing.pricePerFlooring],
      ['head', listing.pricePerHead]
    ]

    for (const [key, raw] of pairs) {
      const n = Number(raw)
      if (Number.isFinite(n) && n > 0) {
        fallback[key] = n
      }
    }

    Object.assign(normalizedPerHeadPrices, fallback)
  }

  // Determine rate type
  const category = Array.isArray(listing.category)
    ? listing.category[0]
    : listing.category
  const categoryString = category || ''

  // Check if equipment with per-item pricing
  const isEquipmentPerItem =
    listing.listingType === LISTING_TYPE.EQUIPMENT &&
    Boolean(categoryString) &&
    PER_HEAD_EQUIPMENT_CATEGORIES.has(categoryString)

  // Handle equipment per-item pricing
  if (
    listing.rateType === RATE_TYPE.PERHEAD &&
    isEquipmentPerItem &&
    categoryString
  ) {
    const results: FormattedRateDisplay[] = []

    // Use the same logic as buildEquipmentLineItems to get labels
    const getLabel = (key: string): string => {
      switch (categoryString) {
        case 'Tables & Seating':
          return key === 'table'
            ? listingStrings.form.equipmentPricing.labels.pricePerTable
            : listingStrings.form.equipmentPricing.labels.pricePerSeating
        case 'Linens & Tableware':
          return key === 'tableLinens'
            ? listingStrings.form.equipmentPricing.labels.pricePerTableLinens
            : listingStrings.form.equipmentPricing.labels.pricePerPersonLinens
        case 'Tents & Canopies':
          return key === 'tent'
            ? listingStrings.form.equipmentPricing.labels.pricePerTent
            : listingStrings.form.equipmentPricing.labels.pricePerCanopy
        case 'Sound & AV Equipment':
          return key === 'speaker'
            ? listingStrings.form.equipmentPricing.labels.pricePerSpeaker
            : listingStrings.form.equipmentPricing.labels.pricePerMicrophone
        case 'Staging & Flooring':
          return key === 'stage'
            ? listingStrings.form.equipmentPricing.labels.pricePerStage
            : listingStrings.form.equipmentPricing.labels.pricePerFlooring
        default:
          return key
      }
    }

    // Get relevant keys for this category
    const categoryKeys: string[] = []
    switch (categoryString) {
      case 'Tables & Seating':
        categoryKeys.push('table', 'chair')
        break
      case 'Linens & Tableware':
        categoryKeys.push('tableLinens', 'personLinens')
        break
      case 'Tents & Canopies':
        categoryKeys.push('tent', 'canopy')
        break
      case 'Sound & AV Equipment':
        categoryKeys.push('speaker', 'microphone')
        break
      case 'Staging & Flooring':
        categoryKeys.push('stage', 'flooring')
        break
    }

    // Add formatted rates for each key that has a price
    for (const key of categoryKeys) {
      const price = normalizedPerHeadPrices[key]
      if (price !== undefined && price > 0) {
        results.push({
          label: getLabel(key),
          price
        })
      }
    }

    if (results.length > 0) {
      return results
    }
  }

  // Handle regular per-head rate
  if (listing.rateType === RATE_TYPE.PERHEAD) {
    const perHeadPrice =
      listing.pricePerHead ??
      normalizedPerHeadPrices.head ??
      (Object.keys(normalizedPerHeadPrices).length === 1
        ? Object.values(normalizedPerHeadPrices)[0]
        : undefined)

    if (perHeadPrice !== undefined && perHeadPrice > 0) {
      return [
        {
          label: listingStrings.form.rateType.options.perHeadRate,
          price: perHeadPrice
        }
      ]
    }
  }

  // Handle fixed rate
  if (listing.rateType === RATE_TYPE.FIXED) {
    const fixedPrice = listing.fixedPrice || listing.rate || 0
    if (fixedPrice > 0) {
      return [
        {
          label: listingStrings.form.rateType.options.fixedRate,
          price: fixedPrice
        }
      ]
    }
  }

  // Handle hourly rate
  if (listing.rateType === RATE_TYPE.PERHOUR) {
    const hourlyPrice = listing.pricePerHour || listing.rate || 0
    if (hourlyPrice > 0) {
      return [
        {
          label: listingStrings.form.rateType.options.hourlyRate,
          price: hourlyPrice
        }
      ]
    }
  }

  // Fallback to rate field
  const fallbackRate = listing.rate || 0
  if (fallbackRate > 0) {
    return [
      {
        label: listingStrings.form.rateType.options.fixedRate,
        price: fallbackRate
      }
    ]
  }

  return []
}

export interface FilterBadge {
  label: string
  key: string
}

const isActiveLocation = (location?: string): boolean =>
  Boolean(location && location !== '')

const isActiveMinPrice = (minPrice?: number): boolean =>
  minPrice !== undefined && minPrice !== PRICE_MIN

const isActiveMaxPrice = (maxPrice?: number): boolean =>
  maxPrice !== undefined && maxPrice !== PRICE_MAX

const isActiveRating = (minRating?: number): boolean => minRating !== undefined

const isActiveCategory = (category?: string): boolean =>
  Boolean(category && category !== '')

const isActiveDeliveryOptions = (deliveryOptions?: string): boolean =>
  Boolean(deliveryOptions && deliveryOptions !== '')

const isActiveVerifiedOnly = (verifiedOnly?: boolean): boolean =>
  verifiedOnly === true

const isActiveRadius = (radius?: number): boolean => radius !== undefined

const getDeliveryBadgeLabel = (deliveryOptions: string): string => {
  switch (deliveryOptions) {
    case DELIVERY_OPTION.CUSTOMER_LOCATION:
      return 'Customer Location'
    case DELIVERY_OPTION.VENDOR_LOCATION:
      return listing.form.deliveryOptions.atVendorLocation
    case DELIVERY_OPTION.PICKUP:
      return listing.filters.delivery.pickup
    case DELIVERY_OPTION.DELIVERY:
      return listing.filters.delivery.delivery
    case DELIVERY_OPTION.PICKUP_AND_DELIVERY:
      return listing.filters.delivery.both
    default:
      return deliveryOptions
  }
}

export const getActiveFilterBadges = (
  filters: Partial<ListingFilters>
): FilterBadge[] => {
  const badges: FilterBadge[] = []

  if (isActiveLocation(filters.address)) {
    badges.push({ label: 'Location', key: 'address' })
  }

  if (isActiveMinPrice(filters.minPrice)) {
    badges.push({ label: `Min: $${filters.minPrice}`, key: 'minPrice' })
  }

  if (isActiveMaxPrice(filters.maxPrice)) {
    badges.push({ label: `Max: $${filters.maxPrice}`, key: 'maxPrice' })
  }

  if (isActiveRating(filters.minRating)) {
    badges.push({
      label: `${filters.minRating}+ stars`,
      key: 'minRating'
    })
  }

  if (isActiveCategory(filters.category)) {
    badges.push({ label: filters.category!, key: 'category' })
  }

  if (isActiveDeliveryOptions(filters.deliveryOptions)) {
    badges.push({
      label: getDeliveryBadgeLabel(filters.deliveryOptions!),
      key: 'deliveryOptions'
    })
  }

  if (isActiveVerifiedOnly(filters.verifiedOnly)) {
    badges.push({
      label: browsePage.filtersPanel.vendorOptions.verifiedOnly,
      key: 'verifiedOnly'
    })
  }

  if (isActiveRadius(filters.radius)) {
    badges.push({
      label: `Radius: ${filters.radius} mi`,
      key: 'radius'
    })
  }

  return badges
}

export const DELIVERY_ICON_BY_OPTION: Partial<
  Record<DELIVERY_OPTION, ComponentType<{ className?: string }>>
> = {
  [DELIVERY_OPTION.CUSTOMER_LOCATION]: MapPin,
  [DELIVERY_OPTION.PICKUP]: Package,
  [DELIVERY_OPTION.DELIVERY]: Truck,
  [DELIVERY_OPTION.PICKUP_AND_DELIVERY]: ShoppingCart,
  [DELIVERY_OPTION.VENDOR_LOCATION]: ShoppingCart
}

export const DEFAULT_DELIVERY_ICON: ComponentType<{ className?: string }> =
  ShoppingCart

export const getDeliveryIcon = (
  deliveryOption: DELIVERY_OPTION
): ComponentType<{ className?: string }> => {
  return DELIVERY_ICON_BY_OPTION[deliveryOption] ?? DEFAULT_DELIVERY_ICON
}

/**
 * Extracts pricePerHour from listing, checking rate field if rateType is PERHOUR
 */
const extractPricePerHour = (
  listing: CreateListingResponse
): number | undefined => {
  if (listing.pricePerHour !== undefined && listing.pricePerHour !== null) {
    return listing.pricePerHour
  }
  if (listing.rateType === RATE_TYPE.PERHOUR && listing.rate) {
    return listing.rate
  }
  return undefined
}

/**
 * Extracts fixedPrice from listing, checking rate field if rateType is FIXED
 */
const extractFixedPrice = (
  listing: CreateListingResponse
): number | undefined => {
  if (listing.fixedPrice !== undefined && listing.fixedPrice !== null) {
    return listing.fixedPrice
  }
  if (listing.rateType === RATE_TYPE.FIXED && listing.rate) {
    return listing.rate
  }
  return undefined
}

/**
 * Extracts pricePerHead from listing, checking perHeadPrices if not directly available
 */
const extractPricePerHead = (
  listing: CreateListingResponse
): number | undefined => {
  if (listing.pricePerHead !== undefined && listing.pricePerHead !== null) {
    return listing.pricePerHead
  }

  if (listing.perHeadPrices && Object.keys(listing.perHeadPrices).length > 0) {
    const category = Array.isArray(listing.category)
      ? listing.category[0]
      : listing.category

    // 1. Check if there's a key matching the category
    if (category && listing.perHeadPrices[category]) {
      return listing.perHeadPrices[category]
    }

    // 2. Check if there's a key matching RATE_TYPE.PERHEAD
    if (listing.perHeadPrices[RATE_TYPE.PERHEAD]) {
      return listing.perHeadPrices[RATE_TYPE.PERHEAD]
    }

    // 3. If there's only one value and it's not an equipment key, use it
    const [firstEntry] = Object.entries(listing.perHeadPrices)
    if (firstEntry) {
      const [key, value] = firstEntry
      if (
        Object.keys(listing.perHeadPrices).length === 1 &&
        !EQUIPMENT_PER_ITEM_KEYS.includes(
          key as (typeof EQUIPMENT_PER_ITEM_KEYS)[number]
        )
      ) {
        return value
      }
    }
  }

  return undefined
}

/**
 * Extracts equipment per-item prices from listing
 */
const extractEquipmentPrices = (
  listing: CreateListingResponse
): Partial<EquipmentPricingFields> => {
  const result: Partial<EquipmentPricingFields> = {}

  // First, try to get from direct fields
  if (listing.pricePerTable !== undefined) {
    result.pricePerTable = listing.pricePerTable
  }
  if (listing.pricePerSeating !== undefined) {
    result.pricePerSeating = listing.pricePerSeating
  }
  if (listing.pricePerTableLinens !== undefined) {
    result.pricePerTableLinens = listing.pricePerTableLinens
  }
  if (listing.pricePerPersonLinens !== undefined) {
    result.pricePerPersonLinens = listing.pricePerPersonLinens
  }
  if (listing.pricePerTent !== undefined) {
    result.pricePerTent = listing.pricePerTent
  }
  if (listing.pricePerCanopy !== undefined) {
    result.pricePerCanopy = listing.pricePerCanopy
  }
  if (listing.pricePerSpeaker !== undefined) {
    result.pricePerSpeaker = listing.pricePerSpeaker
  }
  if (listing.pricePerMicrophone !== undefined) {
    result.pricePerMicrophone = listing.pricePerMicrophone
  }
  if (listing.pricePerStage !== undefined) {
    result.pricePerStage = listing.pricePerStage
  }
  if (listing.pricePerFlooring !== undefined) {
    result.pricePerFlooring = listing.pricePerFlooring
  }

  // Then, extract from perHeadPrices if not already set
  if (listing.perHeadPrices && Object.keys(listing.perHeadPrices).length > 0) {
    for (const [perHeadKey, fieldName] of EQUIPMENT_PRICE_MAPPINGS) {
      if (
        result[fieldName as keyof typeof result] === undefined &&
        listing.perHeadPrices[perHeadKey] !== undefined
      ) {
        result[fieldName as keyof typeof result] =
          listing.perHeadPrices[perHeadKey]
      }
    }
  }

  return result
}

/**
 * Extracts initial form values from a listing response for editing
 */
export const extractListingInitialValues = (
  listing: CreateListingResponse
): Partial<CreateListingPayload> => {
  const equipmentPrices = extractEquipmentPrices(listing)
  const category = Array.isArray(listing.category)
    ? listing.category
    : [listing.category]

  return {
    title: listing.title,
    category,
    description: listing.description,
    location: listing.location,
    minimumHours: listing.minimumHours,
    maximumHours: listing.maximumHours,
    deliveryOptions: listing.deliveryOptions,
    rate: listing.rate,
    rateType: listing.rateType,
    pricePerHour: extractPricePerHour(listing),
    pricePerHead: extractPricePerHead(listing),
    fixedPrice: extractFixedPrice(listing),
    ...equipmentPrices,
    initialQuantity: listing.initialQuantity,
    listingType: listing.listingType,
    images: listing.images
  }
}

export interface FeaturedVendorAvatarBulkInput {
  request: BulkPresignDownloadRequest | null
  listingIdToIndex: Map<string, number>
}

/**
 * Builds bulk presigned download request for vendor avatars from listings.
 * Uses first avatar's folder so bulk API (single folder) can be used.
 * Returns request and map of listingId -> index in response array.
 */
export const getFeaturedVendorAvatarBulkInput = (
  listings: CreateListingResponse[]
): FeaturedVendorAvatarBulkInput => {
  const uniqueAvatars: Array<{ fileName: string; folderName: string }> = []
  const listingIdToIndex = new Map<string, number>()
  let firstFolder: FOLDER_NAME | string | undefined

  for (const listing of listings) {
    const vendor = listing.vendorId
    if (!vendor || typeof vendor !== 'object') continue
    const { avatar } = vendor
    if (
      !avatar ||
      typeof avatar !== 'object' ||
      !avatar.fileName ||
      !avatar.folderName
    )
      continue

    firstFolder = firstFolder ?? (avatar.folderName as FOLDER_NAME)
    if (avatar.folderName !== firstFolder) continue

    const existing = uniqueAvatars.find(
      (a) =>
        a.fileName === avatar.fileName && a.folderName === avatar.folderName
    )
    const index = existing
      ? uniqueAvatars.indexOf(existing)
      : uniqueAvatars.push({
          fileName: avatar.fileName,
          folderName: avatar.folderName
        }) - 1
    listingIdToIndex.set(listing._id, index)
  }

  const request: BulkPresignDownloadRequest | null =
    uniqueAvatars.length > 0 && firstFolder
      ? {
          fileNames: uniqueAvatars.map((a) => a.fileName),
          folderName: firstFolder as FOLDER_NAME
        }
      : null

  return { request, listingIdToIndex }
}
