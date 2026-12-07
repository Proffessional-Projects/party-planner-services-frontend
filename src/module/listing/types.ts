import type { PresignDownloadRequest } from '@/module/media/types'

import type { FIELDS, SORT_OPTION } from '../common/constants/common'
import type { Pagination } from '../common/types'

import type {
  DELIVERY_OPTION,
  LISTING_FREQUENCY,
  LISTING_STATUS,
  LISTING_TYPE,
  RATE_TYPE
} from './constants/enums'

export type ListingDeliveryType = 'PICKUP' | 'DELIVERY' | 'PICKUP_AND_DELIVERY'
export type ListingAuthRestrictionReason = 'ADD_TO_CART' | 'ASK_QUESTION' // TODO: Use or remove it if not needed

export interface TimeSlot {
  startTime: string
  endTime: string
}

export interface WeeklyAvailability {
  monday?: { timeSlots: TimeSlot[] }
  tuesday?: { timeSlots: TimeSlot[] }
  wednesday?: { timeSlots: TimeSlot[] }
  thursday?: { timeSlots: TimeSlot[] }
  friday?: { timeSlots: TimeSlot[] }
  saturday?: { timeSlots: TimeSlot[] }
  sunday?: { timeSlots: TimeSlot[] }
}

export interface ListingVendor {
  _id: string
  email: string
  name: string
  avatarUrl?: string
  avatar?: PresignDownloadRequest
  isVerified?: boolean
  rating?: number
  reviewCount?: number
  isAvailable?: boolean
  availability?: WeeklyAvailability
}

export interface ListingInventory {
  totalAvailable?: number
  remaining?: number
  lowStockThreshold?: number
}

export interface ListingPricing {
  amount: number
  currency: string
  unitLabel: string
}

export interface ListingLocation {
  address: string
  latitude: number
  longitude: number
}

export interface ListingFilters {
  page?: number
  limit?: number
  listingType?: LISTING_TYPE
  category?: string
  favoritesOnly?: boolean
  deliveryOptions?: string
  verifiedOnly?: boolean
  radius?: number
  latitude?: number
  longitude?: number
  address?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  sort?: SORT_OPTION
  userId?: string
  status?: LISTING_STATUS
}

// API contract for POST/PATCH /listings (CreateListingDto)
export type CreateListingApiRateType = RATE_TYPE

export interface CreateListingDto {
  listingType: LISTING_TYPE
  category: string[]
  description: string
  location: ListingLocation
  title: string
  images: PresignDownloadRequest[]
  deliveryOptions: string
  rateType: CreateListingApiRateType
  minimumHours?: number
  maximumHours?: number
  rate?: number
  perHeadPrices?: Record<string, number>
}

export interface ListingFormContext {
  listingType: LISTING_TYPE
  category: string[]
  rateType?: RATE_TYPE
}

export interface CreateListingPayload {
  title: string
  category: string[]
  description: string
  location: ListingLocation
  minimumHours: number
  maximumHours: number
  deliveryOptions: DELIVERY_OPTION | string
  rate: number // Legacy field, kept for backward compatibility
  rateType?: RATE_TYPE // For selectable rate types (Fixed/Hourly)
  pricePerHour?: number // Hourly rate
  pricePerHead?: number // Per-head rate
  fixedPrice?: number // Fixed rate
  // Per-item pricing for equipment categories
  pricePerTable?: number // For Tables & Seating
  pricePerSeating?: number // For Tables & Seating
  pricePerTableLinens?: number // For Linens & Tableware
  pricePerPersonLinens?: number // For Linens & Tableware
  pricePerTent?: number // For Tents & Canopies
  pricePerCanopy?: number // For Tents & Canopies
  pricePerSpeaker?: number // For Sound & AV Equipment
  pricePerMicrophone?: number // For Sound & AV Equipment
  pricePerStage?: number // For Staging & Flooring
  pricePerFlooring?: number // For Staging & Flooring
  frequency?: LISTING_FREQUENCY
  initialQuantity: number | null
  listingType: LISTING_TYPE
  images: (File | PresignDownloadRequest)[]
}

export interface VendorAvailability {
  isAvailable: boolean
  availability?: WeeklyAvailability
}

export interface CreateListingResponse {
  _id: string
  vendorId: ListingVendor
  listingType: LISTING_TYPE
  category: string[] | string
  description: string
  location: ListingLocation
  minimumHours: number
  maximumHours: number
  title: string
  vendorName: string
  images: PresignDownloadRequest[]
  deliveryOptions: DELIVERY_OPTION
  rate: number // Legacy field
  rateType?: RATE_TYPE // For selectable rate types (Fixed/Hourly/PerHead)
  pricePerHour?: number // Hourly rate
  pricePerHead?: number // Per-head rate
  fixedPrice?: number // Fixed rate
  perHeadPrices?: Record<string, number>
  // Per-item pricing for equipment categories
  pricePerTable?: number // For Tables & Seating
  pricePerSeating?: number // For Tables & Seating
  pricePerTableLinens?: number // For Linens & Tableware
  pricePerPersonLinens?: number // For Linens & Tableware
  pricePerTent?: number // For Tents & Canopies
  pricePerCanopy?: number // For Tents & Canopies
  pricePerSpeaker?: number // For Sound & AV Equipment
  pricePerMicrophone?: number // For Sound & AV Equipment
  pricePerStage?: number // For Staging & Flooring
  pricePerFlooring?: number // For Staging & Flooring
  frequency: LISTING_FREQUENCY
  initialQuantity: number | null
  averageRating: number
  totalReviews: number
  isActive: boolean
  isDeleted: boolean
  status?: LISTING_STATUS
  totalBookings: number
  createdAt: string
  updatedAt: string
  __v: number

  locationLabel?: string // TODO: Use it or remove it Human-readable location label for cards
  inventory?: ListingInventory // TODO: Use it or remove it Equipment inventory details for UI
  isFavorite?: boolean // TODO: Use it or remove it User-specific favorite flag, not part of base listing
  vendorAvailability?: VendorAvailability // Vendor availability for booking
}

export interface HasCreatedListingResponse {
  hasCreatedListing: boolean
}

export interface HasCreatedListingApiResponse {
  data: HasCreatedListingResponse
  status: number
  message: string
}

export interface CreateListingApiResponse {
  data: CreateListingResponse
  status: number
  message: string
}

export interface VendorListingListData {
  listings: CreateListingResponse[]
  pagination: Pagination
}

export interface ToggleListingStatusResponse {
  isActive: boolean
}

export interface ToggleListingStatusApiResponse {
  data: ToggleListingStatusResponse
  status: number
  message: string
}

export interface ToggleFavoriteResponse {
  listingId: string
  isFavorite: boolean
}

export interface ToggleFavoriteApiResponse {
  data: ToggleFavoriteResponse
  status: number
  message: string
}

export interface DeleteListingApiResponse {
  data: null
  status: number
  message: string
}

export interface VendorListingListApiResponse {
  data: VendorListingListData
  status: number
  message: string
}
export type ListingFieldSection =
  | 'titleCategory'
  | 'description'
  | 'numericGrid'
  | 'location'
  | 'delivery'

export interface BaseListingFieldConfig {
  name: keyof CreateListingPayload
  section: ListingFieldSection
  kind: FIELDS
  isVisible: (listingType: LISTING_TYPE) => boolean
}

export interface ListingInputFieldConfig extends BaseListingFieldConfig {
  kind: FIELDS.INPUT | FIELDS.TEXTAREA
  getLabel: (listingType: LISTING_TYPE) => string
  getPlaceholder: (listingType: LISTING_TYPE) => string
  type?: 'text' | 'number'
  min?: number
}

export interface ListingSelectFieldConfig extends BaseListingFieldConfig {
  kind: FIELDS.SELECT
  getLabel: (listingType: LISTING_TYPE) => string
  getOptions: (listingType: LISTING_TYPE) => string[]
  isMulti?: (listingType: LISTING_TYPE) => boolean
}

export interface ListingRadioFieldConfig extends BaseListingFieldConfig {
  kind: FIELDS.RADIO
  getLabel: (listingType: LISTING_TYPE) => string
  getOptions: (listingType: LISTING_TYPE) => { value: string; label: string }[]
}

export type ListingFieldConfig =
  | ListingInputFieldConfig
  | ListingSelectFieldConfig
  | ListingRadioFieldConfig

/**
 * Equipment per-item pricing fields
 */
export type EquipmentPricingFields = Pick<
  CreateListingPayload,
  | 'pricePerTable'
  | 'pricePerSeating'
  | 'pricePerTableLinens'
  | 'pricePerPersonLinens'
  | 'pricePerTent'
  | 'pricePerCanopy'
  | 'pricePerSpeaker'
  | 'pricePerMicrophone'
  | 'pricePerStage'
  | 'pricePerFlooring'
>
