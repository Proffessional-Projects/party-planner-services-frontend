import strings from '@/locales/en.json'

import type { ListingFormContext } from '../types'

import { CATEGORIES } from './categories'
import { LISTING_TYPE, RATE_TYPE } from './enums'

const { listing } = strings

/**
 * Rate type configuration for categories
 */
export enum CATEGORY_RATE_TYPE {
  PER_HEAD_ONLY = 'perHeadOnly',
  HOURLY_ONLY = 'hourlyOnly',
  FIXED_ONLY = 'fixedOnly',
  FIXED_OR_HOURLY = 'fixedOrHourly',
  HOURLY_OR_PER_HEAD = 'hourlyOrPerHead',
  PACKAGE_MIXED = 'packageMixed'
}

/**
 * Equipment categories that use per-head pricing
 */
export const PER_HEAD_EQUIPMENT_CATEGORIES = new Set<string>([
  CATEGORIES.TABLES_SEATING,
  CATEGORIES.LINENS_TABLEWARE,
  CATEGORIES.TENTS_CANOPIES,
  CATEGORIES.SOUND_AV,
  CATEGORIES.STAGING_FLOORING
])

/**
 * Categories that must use per-head pricing only
 */
const PER_HEAD_ONLY_CATEGORIES = new Set<string>([
  CATEGORIES.FULL_SERVICE_CATERING,
  CATEGORIES.SPECIALTY_BEVERAGES,
  CATEGORIES.SETUP_BREAKDOWN,
  // Specific Equipment categories that use per-head pricing
  ...PER_HEAD_EQUIPMENT_CATEGORIES
])

/**
 * Categories that must use hourly pricing only
 */
const HOURLY_ONLY_CATEGORIES = new Set<string>([
  CATEGORIES.DJ,
  CATEGORIES.LIVE_BANDS,
  CATEGORIES.PERFORMERS,
  CATEGORIES.KARAOKE,
  CATEGORIES.BAR_SERVICES,
  CATEGORIES.EVENT_PHOTOGRAPHY,
  CATEGORIES.VIDEOGRAPHY,
  CATEGORIES.FACE_PAINTING,
  CATEGORIES.FLORAL,
  // Equipment categories that use hourly pricing
  CATEGORIES.PHOTO_BOOTHS,
  CATEGORIES.BOUNCE_HOUSES
])

/**
 * Categories that use fixed pricing only
 */
const FIXED_ONLY_CATEGORIES = new Set<string>([
  CATEGORIES.BALLOON_DECOR,
  CATEGORIES.THEME_STYLING
])

/**
 * Categories that support both fixed and hourly pricing (user selectable)
 */
const FIXED_OR_HOURLY_CATEGORIES = new Set<string>([CATEGORIES.VENUE_SERVICES])

/**
 * Categories that support both hourly and per-head pricing (user selectable)
 */
const HOURLY_OR_PER_HEAD_CATEGORIES = new Set<string>([CATEGORIES.CATERING])

/**
 * Determines the rate type configuration for a given category
 */
export const getCategoryRateType = (
  category: string,
  listingType: LISTING_TYPE
): CATEGORY_RATE_TYPE => {
  // Packages always use mixed logic
  if (listingType === LISTING_TYPE.PACKAGE) {
    return CATEGORY_RATE_TYPE.PACKAGE_MIXED
  }

  // For equipment, check specific equipment categories first
  if (listingType === LISTING_TYPE.EQUIPMENT) {
    // Check if equipment category uses per-head pricing
    if (PER_HEAD_EQUIPMENT_CATEGORIES.has(category)) {
      return CATEGORY_RATE_TYPE.PER_HEAD_ONLY
    }
    // Equipment categories not in per-head list default to hourly
    if (HOURLY_ONLY_CATEGORIES.has(category)) {
      return CATEGORY_RATE_TYPE.HOURLY_ONLY
    }
    // Default equipment to hourly if not specified
    return CATEGORY_RATE_TYPE.HOURLY_ONLY
  }

  // Check per-head only categories (for services)
  if (PER_HEAD_ONLY_CATEGORIES.has(category)) {
    return CATEGORY_RATE_TYPE.PER_HEAD_ONLY
  }

  // Check hourly only categories
  if (HOURLY_ONLY_CATEGORIES.has(category)) {
    return CATEGORY_RATE_TYPE.HOURLY_ONLY
  }

  // Check fixed only categories
  if (FIXED_ONLY_CATEGORIES.has(category)) {
    return CATEGORY_RATE_TYPE.FIXED_ONLY
  }

  // Check fixed or hourly categories
  if (FIXED_OR_HOURLY_CATEGORIES.has(category)) {
    return CATEGORY_RATE_TYPE.FIXED_OR_HOURLY
  }

  // Check hourly or per-head categories
  if (HOURLY_OR_PER_HEAD_CATEGORIES.has(category)) {
    return CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD
  }

  // Default to hourly for services
  return CATEGORY_RATE_TYPE.HOURLY_ONLY
}

/**
 * Checks if a category requires rate type selection
 */
export const requiresRateTypeChoice = (
  category: string,
  listingType: LISTING_TYPE
): boolean => {
  // Packages don't show rate type selection (defaults to fixed)
  if (listingType === LISTING_TYPE.PACKAGE) {
    return false
  }
  const rateType = getCategoryRateType(category, listingType)
  return (
    rateType === CATEGORY_RATE_TYPE.FIXED_OR_HOURLY ||
    rateType === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD
  )
}

/**
 * Legacy export for backward compatibility
 * @deprecated Use requiresRateTypeChoice instead
 */
export const requiresRateTypeSelection = requiresRateTypeChoice

/**
 * Resolves rate configuration from form context
 * Memoized helper to avoid repeated getCategoryRateType calls
 */
export const resolveRateConfig = (
  context: ListingFormContext
): CATEGORY_RATE_TYPE | null => {
  const category = context.category?.[0]
  if (!category) return null
  return getCategoryRateType(category, context.listingType)
}

/**
 * Visibility predicate helpers
 * Reusable functions to check if fields should be visible
 */
export const showForHourly = (context: ListingFormContext): boolean => {
  const category = context.category?.[0]
  if (!category) return false

  const config = getCategoryRateType(category, context.listingType)
  return (
    config === CATEGORY_RATE_TYPE.HOURLY_ONLY ||
    (config === CATEGORY_RATE_TYPE.FIXED_OR_HOURLY &&
      context.rateType === RATE_TYPE.PERHOUR) ||
    (config === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD &&
      context.rateType === RATE_TYPE.PERHOUR) ||
    (config === CATEGORY_RATE_TYPE.PACKAGE_MIXED &&
      context.rateType === RATE_TYPE.PERHOUR)
  )
}

export const showForFixed = (context: ListingFormContext): boolean => {
  const category = context.category?.[0]
  if (!category) return false

  const config = getCategoryRateType(category, context.listingType)
  return (
    config === CATEGORY_RATE_TYPE.FIXED_ONLY ||
    (config === CATEGORY_RATE_TYPE.FIXED_OR_HOURLY &&
      context.rateType === RATE_TYPE.FIXED) ||
    (config === CATEGORY_RATE_TYPE.PACKAGE_MIXED &&
      context.rateType === RATE_TYPE.FIXED)
  )
}

export const showForPerHead = (context: ListingFormContext): boolean => {
  const category = context.category?.[0]
  if (!category) return false

  // Don't show for equipment categories with per-item pricing
  if (
    context.listingType === LISTING_TYPE.EQUIPMENT &&
    PER_HEAD_EQUIPMENT_CATEGORIES.has(category)
  ) {
    return false
  }

  const config = getCategoryRateType(category, context.listingType)
  return (
    config === CATEGORY_RATE_TYPE.PER_HEAD_ONLY ||
    (config === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD &&
      context.rateType === RATE_TYPE.PERHEAD)
  )
}

export const showForHours = (context: ListingFormContext): boolean => {
  const category = context.category?.[0]
  if (!category) return true

  const config = getCategoryRateType(category, context.listingType)
  if (config === CATEGORY_RATE_TYPE.PER_HEAD_ONLY) return false
  if (config === CATEGORY_RATE_TYPE.FIXED_ONLY) return false
  if (config === CATEGORY_RATE_TYPE.HOURLY_ONLY) return true
  if (
    config === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD &&
    context.rateType === RATE_TYPE.PERHEAD
  ) {
    return false
  }
  if (
    config === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD &&
    context.rateType === RATE_TYPE.PERHOUR
  ) {
    return true
  }
  if (context.rateType === RATE_TYPE.PERHOUR) return true
  if (context.rateType === RATE_TYPE.FIXED) return false
  return true
}

/**
 * Type-safe helper for isVisible callbacks
 */
export const withContext =
  (fn: (ctx: ListingFormContext) => boolean) =>
  (ctx: unknown): boolean =>
    fn(ctx as ListingFormContext)

/**
 * Gets rate type selection options based on the rate configuration
 */
export const getRateTypeOptions = (
  rateConfig: CATEGORY_RATE_TYPE | null
): Array<{ value: RATE_TYPE; label: string }> => {
  if (!rateConfig) return []

  if (rateConfig === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD) {
    return [
      {
        value: RATE_TYPE.PERHOUR,
        label: listing.form.rateType.options.hourlyRate
      },
      {
        value: RATE_TYPE.PERHEAD,
        label: listing.form.rateType.options.perHeadRate
      }
    ]
  }

  // Default options for FIXED_OR_HOURLY and PACKAGE_MIXED
  return [
    {
      value: RATE_TYPE.FIXED,
      label: listing.form.rateType.options.fixedRate
    },
    {
      value: RATE_TYPE.PERHOUR,
      label: listing.form.rateType.options.hourlyRate
    }
  ]
}
