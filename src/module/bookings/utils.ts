import dayjs from 'dayjs'

import strings from '@/locales/en.json'

import { STATUS_PARAM } from '../common/constants/common'
import {
  formatTime24h,
  getIsoDatePart,
  parseDateTime
} from '../common/utils/dateTime'
import {
  DELIVERY_OPTION,
  LISTING_TYPE,
  RATE_TYPE
} from '../listing/constants/enums'
import {
  CATEGORY_RATE_TYPE,
  getCategoryRateType
} from '../listing/constants/rateRules'
import type { CreateListingResponse } from '../listing/types'

import { BOOKING_STATUS, type BookingModalFormValues } from './constants'
import type {
  Booking,
  CalendarSession,
  CalendarSessionsByDate,
  CreateBookingPayload,
  UpdateBookingPayload
} from './types'

const { listing } = strings

const parseDurationHours = (
  duration: string | undefined
): number | undefined => {
  if (!duration) return undefined
  // Accept "2", "2.5", "2 hours", etc. (and avoid multiple '.' edge cases)
  const match = duration.trim().match(/(\d+(?:\.\d+)?)/)
  const numeric = match ? parseFloat(match[1]) : Number.NaN
  return Number.isFinite(numeric) ? numeric : undefined
}

const mapBookingToCalendarSession = (booking: Booking): CalendarSession => {
  const start = parseDateTime(booking.date, booking.time)
  const durationHours = parseDurationHours(booking.duration)
  const end =
    start && durationHours !== undefined
      ? start.add(durationHours, 'hour')
      : undefined

  const startTime = start ? formatTime24h(start) : booking.time
  const endTime = end ? formatTime24h(end) : startTime

  return {
    id: booking._id,
    title: booking.listingId.title,
    startTime,
    endTime,
    price: booking.price,
    status: booking.status,
    // Keep whatever the API sent; avoids "NaN" and preserves units if present.
    duration: booking.duration,
    specialRequests: booking.specialRequests,
    customer: {
      name: booking.customerId?.name,
      email: booking.customerId?.email,
      phone: booking.customerId?.phone
    }
  }
}

export const buildCalendarSessionsByDate = (
  bookings: Booking[]
): CalendarSessionsByDate => {
  return bookings.reduce<CalendarSessionsByDate>((sessionsByDate, booking) => {
    const dateKey =
      getIsoDatePart(booking.date) ?? dayjs(booking.date).format('YYYY-MM-DD')
    const nextSession = mapBookingToCalendarSession(booking)

    const existingSessions = sessionsByDate[dateKey] ?? []

    return {
      ...sessionsByDate,
      [dateKey]: [...existingSessions, nextSession]
    }
  }, {})
}

export const getBookingProgressPercentage = (
  status?: BOOKING_STATUS
): number => {
  if (!status) {
    return 0
  }

  switch (status) {
    case BOOKING_STATUS.NEW_REQUESTS:
      return 30
    case BOOKING_STATUS.CONFIRMED:
      return 70
    case BOOKING_STATUS.REFUNDED:
    case BOOKING_STATUS.DISPUTE_RESOLVED:
    case BOOKING_STATUS.IN_DISPUTE:
    case BOOKING_STATUS.DELIVERED:
      return 100
    case BOOKING_STATUS.CANCELLED:
    default:
      return 0
  }
}

export type BookingNextActionKey = 'confirm' | 'markDelivered'

export interface BookingNextStatusAction {
  nextStatus: BOOKING_STATUS
  labelKey: BookingNextActionKey
}

const getNextStatusAction = (
  status: BOOKING_STATUS
): BookingNextStatusAction | undefined => {
  if (!status || status === BOOKING_STATUS.NEW_REQUESTS) {
    return {
      nextStatus: BOOKING_STATUS.CONFIRMED,
      labelKey: 'confirm'
    }
  }

  if (status === BOOKING_STATUS.CONFIRMED) {
    return {
      nextStatus: BOOKING_STATUS.DELIVERED,
      labelKey: 'markDelivered'
    }
  }

  return undefined
}

export const getNextStatusActionForBooking = (
  booking: Booking,
  enablePaymentFlowUI = false
): BookingNextStatusAction | undefined => {
  const status = booking.status ?? BOOKING_STATUS.NEW_REQUESTS

  // If payment flow is enabled, handle payment-specific logic
  if (enablePaymentFlowUI) {
    // Don't show actions if payment is pending
    if (status === BOOKING_STATUS.CONFIRMED && !booking.isPaid) {
      return undefined
    }

    // Don't show actions if already delivered
    if (status === BOOKING_STATUS.DELIVERED) {
      return undefined
    }
  }

  // Get the next action based on status
  return getNextStatusAction(status)
}

export const getNextStatusForDecline = (
  booking: Booking,
  enablePaymentFlowUI = false
): BOOKING_STATUS | undefined => {
  const status = booking.status ?? BOOKING_STATUS.NEW_REQUESTS

  // In payment flow, decline only applies to new requests
  if (enablePaymentFlowUI && status !== BOOKING_STATUS.NEW_REQUESTS) {
    return undefined
  }

  // Don't allow decline if payment is pending, confirmed and paid, or delivered
  if (enablePaymentFlowUI) {
    const isPaymentPending =
      status === BOOKING_STATUS.CONFIRMED && !booking.isPaid
    const isConfirmedAndPaid =
      status === BOOKING_STATUS.CONFIRMED && booking.isPaid
    const isDelivered = status === BOOKING_STATUS.DELIVERED

    if (isPaymentPending || isConfirmedAndPaid || isDelivered) {
      return undefined
    }
  }

  // Allow decline for new requests
  if (!status || status === BOOKING_STATUS.NEW_REQUESTS) {
    return BOOKING_STATUS.CANCELLED
  }

  return undefined
}

export const buildUpdateBookingPayload = (
  booking: Booking,
  overrides?: Partial<UpdateBookingPayload>
): UpdateBookingPayload => {
  const basePayload: UpdateBookingPayload = {
    date: booking.date.slice(0, 10),
    time: booking.time,
    duration: booking.duration,
    specialRequests: booking.specialRequests ?? '',
    price: booking.price,
    isPaid: booking.isPaid,
    status: booking.status ?? BOOKING_STATUS.NEW_REQUESTS
  }

  return {
    ...basePayload,
    ...overrides
  }
}

// Rate Type Resolution
export interface RateTypeFlags {
  category: string | string[] | undefined
  isFixedRate: boolean
  isHourlyRate: boolean
  isPerHeadRate: boolean
}

// Resolves rate type flags for a listing
export function resolveRateTypeFlags(
  listing: CreateListingResponse
): RateTypeFlags {
  const category = Array.isArray(listing.category)
    ? listing.category[0]
    : listing.category

  const rateTypeConfig = category
    ? getCategoryRateType(category, listing.listingType)
    : null

  const isFixedRate =
    listing.listingType === LISTING_TYPE.PACKAGE ||
    rateTypeConfig === CATEGORY_RATE_TYPE.FIXED_ONLY ||
    (rateTypeConfig === CATEGORY_RATE_TYPE.FIXED_OR_HOURLY &&
      listing.rateType === RATE_TYPE.FIXED)

  const isHourlyRate =
    rateTypeConfig === CATEGORY_RATE_TYPE.HOURLY_ONLY ||
    (rateTypeConfig === CATEGORY_RATE_TYPE.FIXED_OR_HOURLY &&
      listing.rateType === RATE_TYPE.PERHOUR) ||
    (rateTypeConfig === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD &&
      listing.rateType === RATE_TYPE.PERHOUR)

  const isPerHeadRate =
    rateTypeConfig === CATEGORY_RATE_TYPE.PER_HEAD_ONLY ||
    (rateTypeConfig === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD &&
      listing.rateType === RATE_TYPE.PERHEAD)

  return { category, isFixedRate, isHourlyRate, isPerHeadRate }
}

// Equipment Line Items
export interface LineItem {
  label: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export function buildEquipmentLineItems({
  category,
  quantities,
  prices,
  listing
}: {
  category?: string
  quantities: Record<string, number>
  prices: Record<string, number>
  listing: CreateListingResponse
}): LineItem[] {
  if (!category) return []

  const pair = (label: string, key: string, fallback: number): LineItem => ({
    label,
    quantity: quantities[key] || 0,
    unitPrice: prices[key] ?? fallback ?? 0,
    subtotal: (prices[key] ?? fallback ?? 0) * (quantities[key] || 0)
  })

  switch (category) {
    case 'Tables & Seating':
      return [
        pair('Tables', 'table', listing.pricePerTable ?? 0),
        pair('Seatings', 'chair', listing.pricePerSeating ?? 0)
      ]
    case 'Linens & Tableware':
      return [
        pair('Table Linens', 'tableLinens', listing.pricePerTableLinens ?? 0),
        pair('Person Linens', 'personLinens', listing.pricePerPersonLinens ?? 0)
      ]
    case 'Tents & Canopies':
      return [
        pair('Tents', 'tent', listing.pricePerTent ?? 0),
        pair('Canopies', 'canopy', listing.pricePerCanopy ?? 0)
      ]
    case 'Sound & AV Equipment':
      return [
        pair('Speakers', 'speaker', listing.pricePerSpeaker ?? 0),
        pair('Microphones', 'microphone', listing.pricePerMicrophone ?? 0)
      ]
    case 'Staging & Flooring':
      return [
        pair('Stages', 'stage', listing.pricePerStage ?? 0),
        pair('Flooring', 'flooring', listing.pricePerFlooring ?? 0)
      ]
    default:
      return []
  }
}

// Price Calculation
export interface CalculateTotalPriceParams {
  isFixedRate: boolean
  isHourlyRate: boolean
  isPerHeadRate: boolean
  isEquipmentPerItem: boolean
  listing: CreateListingResponse
  duration?: string
  numberOfHeads?: number
  normalizedPerHeadPrices: Record<string, number>
  lineItems: LineItem[]
}

export function calculateTotalPrice({
  isFixedRate,
  isHourlyRate,
  isPerHeadRate,
  isEquipmentPerItem,
  listing,
  duration,
  numberOfHeads,
  normalizedPerHeadPrices,
  lineItems
}: CalculateTotalPriceParams): number {
  if (isFixedRate) {
    return listing.fixedPrice || listing.rate || 0
  }

  if (isHourlyRate) {
    if (!duration) return 0
    const hours = parseInt(duration.replace(' hours', ''), 10)
    if (Number.isNaN(hours)) return 0
    const hourly = listing.pricePerHour || listing.rate || 0
    return hourly * hours
  }

  if (isPerHeadRate) {
    if (isEquipmentPerItem) {
      // Equipment per-item pricing: sum line items
      return lineItems.reduce((sum, item) => sum + item.subtotal, 0)
    }

    // Regular per-head: rate * numberOfHeads
    const perHead =
      listing.pricePerHead ??
      normalizedPerHeadPrices.head ??
      (Object.keys(normalizedPerHeadPrices).length === 1
        ? Object.values(normalizedPerHeadPrices)[0]
        : 0) ??
      listing.rate ??
      0

    return perHead * (numberOfHeads || 0)
  }

  return 0
}

// Form Validation
export interface IsBookingFormValidParams {
  selectedDate: Date | undefined
  isFixedRate: boolean
  isHourlyRate: boolean
  isPerHeadRate: boolean
  isEquipmentPerItem: boolean
  values: BookingModalFormValues
  category?: string
  shouldRequireAddress: boolean
  minimumHours?: number
  maximumHours?: number
}

export function isBookingFormValid({
  selectedDate,
  isFixedRate,
  isHourlyRate,
  isPerHeadRate,
  isEquipmentPerItem,
  values,
  category,
  shouldRequireAddress,
  minimumHours,
  maximumHours
}: IsBookingFormValidParams): boolean {
  if (!selectedDate) return false
  if (shouldRequireAddress && !values.address?.address) return false

  if (isFixedRate) {
    // Fixed rate: only date required
    return true
  }

  if (isHourlyRate) {
    // Hourly rate: date, startTime, duration required
    if (!values.startTime || !values.duration) return false

    // Validate duration is within min/max hours range
    if (minimumHours !== undefined || maximumHours !== undefined) {
      const durationHours = parseDurationHours(values.duration)
      if (durationHours === undefined) return false

      if (minimumHours !== undefined && durationHours < minimumHours) {
        return false
      }
      if (maximumHours !== undefined && durationHours > maximumHours) {
        return false
      }
    }

    return true
  }

  if (isPerHeadRate) {
    if (!isEquipmentPerItem) {
      // Regular per-head: numberOfHeads required
      return Boolean(values.numberOfHeads)
    }

    // Equipment per-item: check based on category
    const categoryFieldMap: Record<string, string[]> = {
      'Tables & Seating': ['numberOfTables', 'numberOfSeatings'],
      'Linens & Tableware': ['numberOfTableLinens', 'numberOfPersonLinens'],
      'Tents & Canopies': ['numberOfTents', 'numberOfCanopies'],
      'Sound & AV Equipment': ['numberOfSpeakers', 'numberOfMicrophones'],
      'Staging & Flooring': ['numberOfStages', 'numberOfFlooring']
    }

    const requiredFields = categoryFieldMap[category ?? '']
    if (!requiredFields) return false

    return requiredFields.every((field) => {
      const value = values[field as keyof BookingModalFormValues]
      return Boolean(value)
    })
  }

  return false
}

// Payload Construction
export interface BuildBookingPayloadParams {
  listing: CreateListingResponse
  values: {
    address?: {
      address?: string
      latitude?: number
      longitude?: number
    }
    startTime?: string
    duration?: string
    specialRequests?: string
    numberOfHeads?: number
    numberOfTables?: number
    numberOfSeatings?: number
    numberOfTableLinens?: number
    numberOfPersonLinens?: number
    numberOfTents?: number
    numberOfCanopies?: number
    numberOfSpeakers?: number
    numberOfMicrophones?: number
    numberOfStages?: number
    numberOfFlooring?: number
  }
  selectedDate: Date
  rateTypeFlags: RateTypeFlags & { isEquipmentPerItem: boolean }
  totalPrice: number
  shouldRequireAddress: boolean
}

export function buildBookingPayload({
  listing,
  values,
  selectedDate,
  rateTypeFlags,
  totalPrice,
  shouldRequireAddress
}: BuildBookingPayloadParams): CreateBookingPayload {
  const { isFixedRate, isHourlyRate, isEquipmentPerItem, category } =
    rateTypeFlags

  const categoryString = Array.isArray(category) ? category[0] : category

  // Determine effective rate type
  let effectiveRateType: RATE_TYPE = RATE_TYPE.PERHEAD
  if (isFixedRate) {
    effectiveRateType = RATE_TYPE.FIXED
  } else if (isHourlyRate) {
    effectiveRateType = RATE_TYPE.PERHOUR
  }

  // Build customer address
  const fallbackAddress = listing.location?.address ?? 'N/A'
  const enteredAddress = (values.address?.address ?? '').trim()
  const customerAddress = {
    latitude: values.address?.latitude ?? listing.location?.latitude ?? 0,
    longitude: values.address?.longitude ?? listing.location?.longitude ?? 0,
    address: enteredAddress || (shouldRequireAddress ? '' : fallbackAddress)
  }

  // Build base payload
  const payload: CreateBookingPayload = {
    listingId: listing._id,
    rateType: effectiveRateType,
    date: dayjs(selectedDate).format('YYYY-MM-DD'),
    customerAddress,
    price: totalPrice,
    specialRequests: values.specialRequests || undefined,
    status: BOOKING_STATUS.NEW_REQUESTS
  }

  // Add time and duration for hourly rates
  if (effectiveRateType === RATE_TYPE.PERHOUR) {
    payload.time = values.startTime
    payload.duration = values.duration
  }

  // Add per-head counts for per-head rates
  if (effectiveRateType === RATE_TYPE.PERHEAD) {
    if (isEquipmentPerItem && categoryString) {
      const categoryCountsMap: Record<string, Record<string, number>> = {
        'Tables & Seating': {
          table: values.numberOfTables || 0,
          chair: values.numberOfSeatings || 0
        },
        'Linens & Tableware': {
          tableLinens: values.numberOfTableLinens || 0,
          personLinens: values.numberOfPersonLinens || 0
        },
        'Tents & Canopies': {
          tent: values.numberOfTents || 0,
          canopy: values.numberOfCanopies || 0
        },
        'Sound & AV Equipment': {
          speaker: values.numberOfSpeakers || 0,
          microphone: values.numberOfMicrophones || 0
        },
        'Staging & Flooring': {
          stage: values.numberOfStages || 0,
          flooring: values.numberOfFlooring || 0
        }
      }

      const counts = categoryCountsMap[categoryString]
      if (counts) {
        payload.perHeadCounts = counts
      }
    } else {
      payload.perHeadCounts = { head: values.numberOfHeads || 0 }
    }
  }

  return payload
}

export function shouldRequireAddress(
  deliveryOptions: string | undefined
): boolean {
  return (
    deliveryOptions === DELIVERY_OPTION.CUSTOMER_LOCATION ||
    deliveryOptions === DELIVERY_OPTION.DELIVERY ||
    deliveryOptions === DELIVERY_OPTION.PICKUP_AND_DELIVERY
  )
}

// Summary Display Utilities
export interface SummaryRateInfo {
  rate: number
  rateType: RATE_TYPE | undefined
}

export function calculateSummaryRate({
  listing,
  isFixedRate,
  isHourlyRate,
  isPerHeadRate,
  isEquipmentPerItem
}: {
  listing: CreateListingResponse
  isFixedRate: boolean
  isHourlyRate: boolean
  isPerHeadRate: boolean
  isEquipmentPerItem: boolean
}): SummaryRateInfo {
  let calculatedRate = listing.rate || 0
  let calculatedRateType: RATE_TYPE | undefined

  if (isFixedRate) {
    calculatedRate = listing.fixedPrice || listing.rate || 0
    calculatedRateType = RATE_TYPE.FIXED
  } else if (isHourlyRate) {
    calculatedRate = listing.pricePerHour || listing.rate || 0
    calculatedRateType = RATE_TYPE.PERHOUR
  } else if (isPerHeadRate && !isEquipmentPerItem) {
    calculatedRate = listing.pricePerHead || listing.rate || 0
    calculatedRateType = RATE_TYPE.PERHEAD
  }

  return { rate: calculatedRate, rateType: calculatedRateType }
}

export interface FormattedPerHeadPrice {
  key: string
  label: string
  value: number
}

export function formatPerHeadPrices(
  perHeadPrices: Record<string, number> | undefined
): FormattedPerHeadPrice[] {
  if (!perHeadPrices || Object.keys(perHeadPrices).length === 0) {
    return []
  }

  return Object.entries(perHeadPrices).map(([key, value]) => {
    const label = key
      .replace(/_/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\b\w/g, (c) => c.toUpperCase())
    return { key, label, value }
  })
}

/**
 * Gets the rate label string based on rate type
 */
export function getRateLabel(rateType: RATE_TYPE | undefined): string {
  const { bookings } = strings

  if (rateType === RATE_TYPE.FIXED) {
    return bookings.modals.bookModal.fixedPrice
  }
  if (rateType === RATE_TYPE.PERHEAD) {
    return bookings.modals.bookModal.pricePerHead
  }
  return bookings.modals.bookModal.pricePerHour
}

/**
 * Gets the rate display string based on rate type
 */
export const getRateDisplay = (
  rateType: RATE_TYPE,
  rate: number,
  formatPrice: (price: number) => string
): string => {
  if (rateType === RATE_TYPE.PERHOUR) {
    return `${formatPrice(rate)}/hr`
  } else if (rateType === RATE_TYPE.PERHEAD) {
    return `${formatPrice(rate)}/head`
  }
  return `${formatPrice(rate)}/session`
}

/**
 * Gets the delivery option label string based on delivery option value
 */
export function getDeliveryOptionLabel(
  deliveryOption: string | undefined
): string {
  if (!deliveryOption) {
    return listing.form.fields.deliveryOptions
  }

  const labelMap: Record<string, string> = {
    [DELIVERY_OPTION.PICKUP]: listing.form.deliveryOptions.pickupOnly,
    [DELIVERY_OPTION.DELIVERY]: listing.form.deliveryOptions.deliveryOnly,
    [DELIVERY_OPTION.PICKUP_AND_DELIVERY]:
      listing.form.deliveryOptions.pickupAndDelivery,
    [DELIVERY_OPTION.VENDOR_LOCATION]:
      listing.form.deliveryOptions.atVendorLocation,
    [DELIVERY_OPTION.CUSTOMER_LOCATION]:
      listing.form.deliveryOptions.atCustomerLocation
  }

  return labelMap[deliveryOption] || listing.form.fields.deliveryOptions
}

interface BaseArgs {
  listing: CreateListingResponse
  values: BookingModalFormValues
  selectedDate: Date
  rateTypeFlags: RateTypeFlags & { isEquipmentPerItem: boolean }
  totalPrice: number
  shouldRequireAddress: boolean
}

export const createBookingPayloadFromForm = ({
  listing,
  values,
  selectedDate,
  rateTypeFlags,
  totalPrice,
  shouldRequireAddress
}: BaseArgs) =>
  buildBookingPayload({
    listing,
    values,
    selectedDate,
    rateTypeFlags,
    totalPrice,
    shouldRequireAddress
  })

export const getInitialStatusFromSearch = (): BOOKING_STATUS | 'all' => {
  if (typeof window === 'undefined') return 'all'
  const params = new URLSearchParams(window.location.search)
  const s = params.get(STATUS_PARAM)
  return s && Object.values(BOOKING_STATUS).includes(s as BOOKING_STATUS)
    ? (s as BOOKING_STATUS)
    : 'all'
}
