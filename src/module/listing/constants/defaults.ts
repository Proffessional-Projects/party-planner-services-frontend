import type { CreateListingPayload } from '../types'

import {
  DELIVERY_OPTION,
  LISTING_FREQUENCY,
  LISTING_TYPE,
  RATE_TYPE
} from './enums'

const BASE_LISTING_FORM_DEFAULT_VALUES: CreateListingPayload = {
  title: '',
  category: [],
  description: '',
  location: { address: '', latitude: 0, longitude: 0 },
  minimumHours: 1,
  maximumHours: 4,
  deliveryOptions: '',
  rate: 0, // Legacy field
  rateType: undefined,
  pricePerHour: undefined,
  pricePerHead: undefined,
  fixedPrice: undefined,
  // Per-item pricing for equipment categories
  pricePerTable: undefined,
  pricePerSeating: undefined,
  pricePerTableLinens: undefined,
  pricePerPersonLinens: undefined,
  pricePerTent: undefined,
  pricePerCanopy: undefined,
  pricePerSpeaker: undefined,
  pricePerMicrophone: undefined,
  pricePerStage: undefined,
  pricePerFlooring: undefined,
  frequency: LISTING_FREQUENCY.HOURLY,
  initialQuantity: null,
  listingType: LISTING_TYPE.SERVICE,
  images: []
}

const BASE_LISTING_FORM_DEFAULTS_BY_TYPE: Record<
  LISTING_TYPE,
  CreateListingPayload
> = {
  [LISTING_TYPE.SERVICE]: {
    ...BASE_LISTING_FORM_DEFAULT_VALUES,
    // Default services to vendor's location (label: "At My Location")
    deliveryOptions: DELIVERY_OPTION.DELIVERY,
    frequency: LISTING_FREQUENCY.HOURLY,
    listingType: LISTING_TYPE.SERVICE,
    initialQuantity: null
  },
  [LISTING_TYPE.EQUIPMENT]: {
    ...BASE_LISTING_FORM_DEFAULT_VALUES,
    frequency: LISTING_FREQUENCY.HOURLY,
    listingType: LISTING_TYPE.EQUIPMENT,
    initialQuantity: null
  },
  [LISTING_TYPE.PACKAGE]: {
    ...BASE_LISTING_FORM_DEFAULT_VALUES,
    frequency: LISTING_FREQUENCY.HOURLY,
    listingType: LISTING_TYPE.PACKAGE,
    initialQuantity: null,
    rateType: RATE_TYPE.FIXED // Default to fixed rate for packages
  }
}

/**
 * Creates listing form default values with proper type-specific defaults
 * Pure factory function for easier testing
 */
export const LISTING_FORM_DEFAULT_VALUES = (
  listingType: LISTING_TYPE,
  initialValues: Partial<CreateListingPayload> = {}
): CreateListingPayload => {
  const base = BASE_LISTING_FORM_DEFAULTS_BY_TYPE[listingType]

  return {
    ...base,
    ...initialValues,
    location: {
      address: initialValues.location?.address ?? base.location.address ?? '',
      latitude: initialValues.location?.latitude ?? base.location.latitude,
      longitude: initialValues.location?.longitude ?? base.location.longitude
    },
    // Images are handled separately - form only tracks PresignDownloadRequest objects
    // Files are managed through the image upload component
    images: base.images,
    initialQuantity:
      initialValues.initialQuantity !== undefined
        ? initialValues.initialQuantity
        : base.initialQuantity,
    rate:
      initialValues.rate !== undefined ? Number(initialValues.rate) : base.rate,
    minimumHours:
      initialValues.minimumHours !== undefined
        ? Number(initialValues.minimumHours)
        : base.minimumHours,
    maximumHours:
      initialValues.maximumHours !== undefined
        ? Number(initialValues.maximumHours)
        : base.maximumHours
  }
}
