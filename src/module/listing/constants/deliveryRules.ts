import strings from '@/locales/en.json'

import { CATEGORIES } from './categories'
import { DELIVERY_OPTION, LISTING_TYPE } from './enums'

const { listing } = strings

/**
 * Service categories that require AT_VENDOR_LOCATION to be auto-set (no radio buttons shown)
 */
const SERVICE_AUTO_SET_VENDOR_LOCATION_CATEGORIES = new Set<string>([
  CATEGORIES.VENUE_SERVICES
])

/**
 * Service categories that require CUSTOMER_LOCATION to be auto-set (no radio buttons shown)
 */
const SERVICE_AUTO_SET_CUSTOMER_LOCATION_CATEGORIES = new Set<string>([
  CATEGORIES.DJ,
  CATEGORIES.LIVE_BANDS,
  CATEGORIES.PERFORMERS,
  CATEGORIES.KARAOKE,
  CATEGORIES.BAR_SERVICES,
  CATEGORIES.EVENT_PHOTOGRAPHY,
  CATEGORIES.VIDEOGRAPHY,
  CATEGORIES.BALLOON_DECOR,
  CATEGORIES.THEME_STYLING,
  CATEGORIES.GAMES,
  CATEGORIES.FACE_PAINTING,
  CATEGORIES.SETUP_BREAKDOWN
])

const isVenueCategory = (category: string): boolean =>
  category.toLowerCase().includes('venue')

/**
 * Gets service location options based on listing type and category.
 * Returns options array and whether the field should be visible.
 */
export const getServiceLocationOptions = (
  listingType: LISTING_TYPE,
  category?: string
): {
  options: { value: DELIVERY_OPTION; label: string }[]
  shouldShowField: boolean
  autoSetValue?: DELIVERY_OPTION
} => {
  const selectedCategory = category ?? ''

  // Special case: Some services always happen at customer location (auto-set and hide field)
  if (
    listingType === LISTING_TYPE.SERVICE &&
    SERVICE_AUTO_SET_CUSTOMER_LOCATION_CATEGORIES.has(selectedCategory)
  ) {
    return {
      options: [],
      shouldShowField: false,
      autoSetValue: DELIVERY_OPTION.CUSTOMER_LOCATION
    }
  }

  // Special case: Venue Services auto-set AT_VENDOR_LOCATION
  if (
    listingType === LISTING_TYPE.SERVICE &&
    SERVICE_AUTO_SET_VENDOR_LOCATION_CATEGORIES.has(selectedCategory)
  ) {
    return {
      options: [],
      shouldShowField: false,
      autoSetValue: DELIVERY_OPTION.VENDOR_LOCATION
    }
  }

  // Services: Show PICKUP, DELIVERY, PICKUP_AND_DELIVERY
  if (listingType === LISTING_TYPE.SERVICE) {
    return {
      options: [
        {
          value: DELIVERY_OPTION.PICKUP,
          label: listing.form.deliveryOptions.pickupOnly
        },
        {
          value: DELIVERY_OPTION.DELIVERY,
          label: listing.form.deliveryOptions.deliveryOnly
        },
        {
          value: DELIVERY_OPTION.PICKUP_AND_DELIVERY,
          label: listing.form.deliveryOptions.pickupAndDelivery
        }
      ],
      shouldShowField: true
    }
  }

  // Equipment: Show PICKUP, DELIVERY, PICKUP_AND_DELIVERY
  if (listingType === LISTING_TYPE.EQUIPMENT) {
    return {
      options: [
        {
          value: DELIVERY_OPTION.PICKUP,
          label: listing.form.deliveryOptions.pickupOnly
        },
        {
          value: DELIVERY_OPTION.DELIVERY,
          label: listing.form.deliveryOptions.deliveryOnly
        },
        {
          value: DELIVERY_OPTION.PICKUP_AND_DELIVERY,
          label: listing.form.deliveryOptions.pickupAndDelivery
        }
      ],
      shouldShowField: true
    }
  }

  // Packages: If venue category is selected, force AT_VENDOR_LOCATION; otherwise show all options
  if (
    listingType === LISTING_TYPE.PACKAGE &&
    isVenueCategory(selectedCategory)
  ) {
    return {
      options: [
        {
          value: DELIVERY_OPTION.VENDOR_LOCATION,
          label: listing.form.deliveryOptions.atVendorLocation
        }
      ],
      shouldShowField: true,
      autoSetValue: DELIVERY_OPTION.VENDOR_LOCATION
    }
  }

  // Packages: Show all options
  return {
    options: [
      {
        value: DELIVERY_OPTION.VENDOR_LOCATION,
        label: listing.form.deliveryOptions.atVendorLocation
      },
      {
        value: DELIVERY_OPTION.PICKUP,
        label: listing.form.deliveryOptions.pickupOnly
      },
      {
        value: DELIVERY_OPTION.DELIVERY,
        label: listing.form.deliveryOptions.deliveryOnly
      },
      {
        value: DELIVERY_OPTION.PICKUP_AND_DELIVERY,
        label: listing.form.deliveryOptions.pickupAndDelivery
      }
    ],
    shouldShowField: true
  }
}
