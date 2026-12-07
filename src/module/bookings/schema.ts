import { z } from 'zod'

import strings from '@/locales/en.json'
import { LISTING_TYPE, RATE_TYPE } from '@/module/listing/constants/enums'
import {
  CATEGORY_RATE_TYPE,
  getCategoryRateType,
  PER_HEAD_EQUIPMENT_CATEGORIES
} from '@/module/listing/constants/rateRules'
import type { CreateListingResponse } from '@/module/listing/types'

import type { BookingModalFormValues } from './constants'
import { shouldRequireAddress } from './utils'

const { validation } = strings

// Optional numeric field helper (for fields that may not be shown)
const optionalPositiveIntegerField = () =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null || val === '') return undefined
      const num = Number(val)
      return Number.isNaN(num) ? undefined : num
    },
    z
      .number({
        invalid_type_error: validation.booking.valueMustBeNumber
      })
      .int(validation.booking.valueMustBeWholeNumber)
      .min(1, validation.booking.valueMustBeGreaterThanZero)
      .optional()
  )

// Equipment quantity: allows 0; at least one field in the category must be >= 1
const optionalNonNegativeIntegerField = () =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null || val === '') return undefined
      const num = Number(val)
      return Number.isNaN(num) ? undefined : num
    },
    z
      .number({
        invalid_type_error: validation.booking.valueMustBeNumber
      })
      .int(validation.booking.valueMustBeWholeNumber)
      .min(0, validation.booking.valueMustBeZeroOrGreater)
      .optional()
  )

// Base schema with all optional fields
const baseSchema = z.object({
  startTime: z.string().optional(),
  duration: z.string().optional(),
  address: z
    .object({
      address: z.string().optional(),
      latitude: z.number().optional(),
      longitude: z.number().optional()
    })
    .optional(),
  specialRequests: z.string(),
  // Per-head quantity fields (all optional by default)
  numberOfHeads: optionalPositiveIntegerField(),
  // Per-item quantity fields for equipment (0 allowed; at least one in category must be >= 1)
  numberOfTables: optionalNonNegativeIntegerField(),
  numberOfSeatings: optionalNonNegativeIntegerField(),
  numberOfTableLinens: optionalNonNegativeIntegerField(),
  numberOfPersonLinens: optionalNonNegativeIntegerField(),
  numberOfTents: optionalNonNegativeIntegerField(),
  numberOfCanopies: optionalNonNegativeIntegerField(),
  numberOfSpeakers: optionalNonNegativeIntegerField(),
  numberOfMicrophones: optionalNonNegativeIntegerField(),
  numberOfStages: optionalNonNegativeIntegerField(),
  numberOfFlooring: optionalNonNegativeIntegerField()
})

// Generate schema based on listing's rate type and visible fields
export function getBookingModalSchema(listing: CreateListingResponse) {
  const category = Array.isArray(listing.category)
    ? listing.category[0]
    : listing.category

  const isEquipmentPerItem =
    listing.listingType === LISTING_TYPE.EQUIPMENT &&
    Boolean(category) &&
    PER_HEAD_EQUIPMENT_CATEGORIES.has(category!)

  const shouldRequireAddressValue = shouldRequireAddress(
    listing.deliveryOptions
  )

  // Determine which fields are shown based on rate type
  const categoryString = Array.isArray(listing.category)
    ? listing.category[0]
    : listing.category

  // Check rate type configuration
  const rateTypeConfig = category
    ? getCategoryRateType(category, listing.listingType)
    : null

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

  // Build schema with conditional validation
  return baseSchema
    .refine(
      (data) => {
        // Address validation: required only if shouldRequireAddressValue is true
        if (shouldRequireAddressValue) {
          if (!data.address?.address || data.address.address.trim() === '') {
            return false
          }
        }
        return true
      },
      {
        message: validation.booking.addressRequired,
        path: ['address', 'address']
      }
    )
    .refine(
      (data) => {
        // Hourly rate: startTime and duration required
        if (isHourlyRate) {
          if (!data.startTime || data.startTime.trim() === '') {
            return false
          }
        }
        return true
      },
      {
        message: validation.booking.startTimeRequired,
        path: ['startTime']
      }
    )
    .refine(
      (data) => {
        // Hourly rate: duration required
        if (isHourlyRate) {
          if (!data.duration || data.duration.trim() === '') {
            return false
          }
        }
        return true
      },
      {
        message: validation.booking.durationRequired,
        path: ['duration']
      }
    )
    .superRefine((data, ctx) => {
      // Per-head rate validation
      if (isPerHeadRate) {
        if (isEquipmentPerItem) {
          // Equipment per-item: at least one quantity in the category must be >= 1
          const categoryFieldMap: Record<string, string[]> = {
            'Tables & Seating': ['numberOfTables', 'numberOfSeatings'],
            'Linens & Tableware': [
              'numberOfTableLinens',
              'numberOfPersonLinens'
            ],
            'Tents & Canopies': ['numberOfTents', 'numberOfCanopies'],
            'Sound & AV Equipment': ['numberOfSpeakers', 'numberOfMicrophones'],
            'Staging & Flooring': ['numberOfStages', 'numberOfFlooring']
          }

          const requiredFields = categoryFieldMap[categoryString ?? '']
          if (requiredFields) {
            const values = requiredFields.map(
              (field) => data[field as keyof BookingModalFormValues]
            ) as (number | undefined)[]
            const atLeastOneNonZero = values.some(
              (v) => typeof v === 'number' && v >= 1
            )
            if (!atLeastOneNonZero) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: validation.booking.atLeastOneQuantityRequired,
                path: [requiredFields[0]]
              })
            }
          }
        } else {
          // Regular per-head: numberOfHeads required
          if (data.numberOfHeads === undefined || data.numberOfHeads === null) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.booking.valueRequired,
              path: ['numberOfHeads']
            })
          }
        }
      }
    })
}

// Default schema for backward compatibility (all fields optional)
export const bookingModalSchema = baseSchema
