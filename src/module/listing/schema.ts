import { z } from 'zod'

import strings from '@/locales/en.json'

import { MAX_FILE_SIZE } from '../common/constants/common'
import { FOLDER_NAME } from '../media/constant'

import { CATEGORIES } from './constants/categories'
import { LISTING_FREQUENCY, LISTING_TYPE, RATE_TYPE } from './constants/enums'
import {
  CATEGORY_RATE_TYPE,
  getCategoryRateType,
  PER_HEAD_EQUIPMENT_CATEGORIES
} from './constants/rateRules'
import type { ListingLocation } from './types'

const { validation } = strings

const listingLocationSchema: z.ZodType<ListingLocation> = z.object({
  address: z.string().min(1, validation.listing.locationRequired),
  latitude: z.coerce.number().refine((v) => v >= -90 && v <= 90, {
    message: 'Latitude must be between -90 and 90'
  }),
  longitude: z.coerce.number().refine((v) => v >= -180 && v <= 180, {
    message: 'Longitude must be between -180 and 180'
  })
})

const numericField = (
  requiredMessage: string,
  min?: number,
  minMessage?: string
) =>
  z.coerce.number().refine(
    (value) => {
      if (!Number.isFinite(value)) return false
      if (min !== undefined && value < min) return false
      return true
    },
    { message: minMessage ?? requiredMessage }
  )

const baseCreateListingSchema = z.object({
  title: z.string().min(1, validation.listing.titleRequired),
  category: z
    .array(z.string().min(1))
    .min(1, validation.listing.categoryRequired),
  description: z.string().min(1, validation.listing.descriptionRequired),
  location: listingLocationSchema,
  minimumHours: numericField(
    validation.listing.minHoursRequired,
    1,
    validation.listing.minHoursRequired
  ),
  maximumHours: numericField(
    validation.listing.maxHoursRequired,
    1,
    validation.listing.maxHoursRequired
  ),
  deliveryOptions: z.string().min(1, validation.listing.deliveryRequired),
  rate: z.coerce.number(), // Legacy field
  rateType: z.nativeEnum(RATE_TYPE).optional(),
  pricePerHour: numericField(
    validation.listing.hourlyRateRequired,
    1,
    validation.listing.hourlyRateRequired
  ).optional(),
  pricePerHead: z.coerce.number().optional(),
  fixedPrice: z.coerce.number().optional(),
  // Per-item pricing for equipment categories
  pricePerTable: z.coerce.number().optional(),
  pricePerSeating: z.coerce.number().optional(),
  pricePerTableLinens: z.coerce.number().optional(),
  pricePerPersonLinens: z.coerce.number().optional(),
  pricePerTent: z.coerce.number().optional(),
  pricePerCanopy: z.coerce.number().optional(),
  pricePerSpeaker: z.coerce.number().optional(),
  pricePerMicrophone: z.coerce.number().optional(),
  pricePerStage: z.coerce.number().optional(),
  pricePerFlooring: z.coerce.number().optional(),
  frequency: z.nativeEnum(LISTING_FREQUENCY).optional(),
  initialQuantity: z.coerce.number().nullable(),
  listingType: z.nativeEnum(LISTING_TYPE),
  images: z
    .array(
      z.union([
        z.instanceof(File),
        z.object({
          fileName: z.string(),
          folderName: z.nativeEnum(FOLDER_NAME).optional()
        })
      ]),
      {
        required_error: validation.listing.imagesRequired
      }
    )
    .max(6, validation.listing.imagesMaxLimit)
    .refine(
      (files) => {
        return files.every((file) => {
          // Only validate File instances, not existing file objects
          if (file instanceof File) {
            return file.size <= MAX_FILE_SIZE
          }
          return true
        })
      },
      {
        message: validation.listing.imageSizeLimit
      }
    )
})

export const createListingSchema = (
  listingType: LISTING_TYPE,
  existingImagesCount = 0
) =>
  baseCreateListingSchema.superRefine((data, ctx) => {
    const minimumHours = Number(data.minimumHours)
    const maximumHours = Number(data.maximumHours)

    // Validate hours range
    if (
      Number.isFinite(minimumHours) &&
      Number.isFinite(maximumHours) &&
      minimumHours >= maximumHours
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: validation.listing.minHoursGreaterThanMax,
        path: ['maximumHours']
      })
    }

    // Validate images: require at least one image
    // When editing, existing images are synced into form's images array via useEffect.
    // If formImagesCount is 0 but existingImagesCount > 0, it means sync hasn't happened yet,
    // so we use existingImagesCount as fallback. Otherwise, we check formImagesCount.
    const formImagesCount = data.images?.length ?? 0
    const hasImages =
      formImagesCount > 0 || (formImagesCount === 0 && existingImagesCount > 0)
    if (!hasImages) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: validation.listing.imagesRequired,
        path: ['images']
      })
    }

    // Get selected category for rate validation
    const selectedCategory = data.category?.[0] ?? ''
    const rateTypeConfig = selectedCategory
      ? getCategoryRateType(selectedCategory, listingType)
      : null

    // Validate rate fields based on category and rate type
    if (selectedCategory && rateTypeConfig) {
      // Equipment categories with per-item pricing
      if (
        listingType === LISTING_TYPE.EQUIPMENT &&
        PER_HEAD_EQUIPMENT_CATEGORIES.has(selectedCategory)
      ) {
        // Validate Tables & Seating
        if (selectedCategory === CATEGORIES.TABLES_SEATING) {
          const pricePerTable = Number(data.pricePerTable)
          const pricePerSeating = Number(data.pricePerSeating)
          if (!Number.isFinite(pricePerTable) || pricePerTable <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerTableRequired,
              path: ['pricePerTable']
            })
          }
          if (!Number.isFinite(pricePerSeating) || pricePerSeating <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerSeatingRequired,
              path: ['pricePerSeating']
            })
          }
        }
        // Validate Linens & Tableware
        else if (selectedCategory === CATEGORIES.LINENS_TABLEWARE) {
          const pricePerTableLinens = Number(data.pricePerTableLinens)
          const pricePerPersonLinens = Number(data.pricePerPersonLinens)
          if (
            !Number.isFinite(pricePerTableLinens) ||
            pricePerTableLinens <= 0
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerTableRequired,
              path: ['pricePerTableLinens']
            })
          }
          if (
            !Number.isFinite(pricePerPersonLinens) ||
            pricePerPersonLinens <= 0
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerLinensRequired,
              path: ['pricePerPersonLinens']
            })
          }
        }
        // Validate Tents & Canopies
        else if (selectedCategory === CATEGORIES.TENTS_CANOPIES) {
          const pricePerTent = Number(data.pricePerTent)
          const pricePerCanopy = Number(data.pricePerCanopy)
          if (!Number.isFinite(pricePerTent) || pricePerTent <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerTentRequired,
              path: ['pricePerTent']
            })
          }
          if (!Number.isFinite(pricePerCanopy) || pricePerCanopy <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerCanopyRequired,
              path: ['pricePerCanopy']
            })
          }
        }
        // Validate Sound & AV Equipment
        else if (selectedCategory === CATEGORIES.SOUND_AV) {
          const pricePerSpeaker = Number(data.pricePerSpeaker)
          const pricePerMicrophone = Number(data.pricePerMicrophone)
          if (!Number.isFinite(pricePerSpeaker) || pricePerSpeaker <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerSpeakerRequired,
              path: ['pricePerSpeaker']
            })
          }
          if (!Number.isFinite(pricePerMicrophone) || pricePerMicrophone <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerMicrophoneRequired,
              path: ['pricePerMicrophone']
            })
          }
        }
        // Validate Staging & Flooring
        else if (selectedCategory === CATEGORIES.STAGING_FLOORING) {
          const pricePerStage = Number(data.pricePerStage)
          const pricePerFlooring = Number(data.pricePerFlooring)
          if (!Number.isFinite(pricePerStage) || pricePerStage <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerStageRequired,
              path: ['pricePerStage']
            })
          }
          if (!Number.isFinite(pricePerFlooring) || pricePerFlooring <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerFlooringRequired,
              path: ['pricePerFlooring']
            })
          }
        }
      }
      // Per-head only categories (non-equipment)
      else if (rateTypeConfig === CATEGORY_RATE_TYPE.PER_HEAD_ONLY) {
        const pricePerHead = Number(data.pricePerHead)
        if (!Number.isFinite(pricePerHead) || pricePerHead <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: validation.listing.pricePerHeadRequired,
            path: ['pricePerHead']
          })
        }
      }
      // Hourly only categories
      else if (rateTypeConfig === CATEGORY_RATE_TYPE.HOURLY_ONLY) {
        const pricePerHour = Number(data.pricePerHour)
        if (!Number.isFinite(pricePerHour) || pricePerHour <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: validation.listing.hourlyRateRequired,
            path: ['pricePerHour']
          })
        }
      }
      // Fixed only categories
      else if (rateTypeConfig === CATEGORY_RATE_TYPE.FIXED_ONLY) {
        const fixedPrice = Number(data.fixedPrice)
        if (!Number.isFinite(fixedPrice) || fixedPrice <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: validation.listing.fixedPriceRequired,
            path: ['fixedPrice']
          })
        }
      }
      // Fixed or Hourly (user selectable)
      else if (rateTypeConfig === CATEGORY_RATE_TYPE.FIXED_OR_HOURLY) {
        if (!data.rateType) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: validation.listing.rateTypeRequired,
            path: ['rateType']
          })
        } else if (data.rateType === RATE_TYPE.PERHOUR) {
          const pricePerHour = Number(data.pricePerHour)
          if (!Number.isFinite(pricePerHour) || pricePerHour <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.hourlyRateRequired,
              path: ['pricePerHour']
            })
          }
        } else if (data.rateType === RATE_TYPE.FIXED) {
          const fixedPrice = Number(data.fixedPrice)
          if (!Number.isFinite(fixedPrice) || fixedPrice <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.fixedPriceRequired,
              path: ['fixedPrice']
            })
          }
        }
      }
      // Hourly or Per-Head (user selectable)
      else if (rateTypeConfig === CATEGORY_RATE_TYPE.HOURLY_OR_PER_HEAD) {
        if (!data.rateType) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: validation.listing.rateTypeRequired,
            path: ['rateType']
          })
        } else if (data.rateType === RATE_TYPE.PERHOUR) {
          const pricePerHour = Number(data.pricePerHour)
          if (!Number.isFinite(pricePerHour) || pricePerHour <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.hourlyRateRequired,
              path: ['pricePerHour']
            })
          }
        } else if (data.rateType === RATE_TYPE.PERHEAD) {
          const pricePerHead = Number(data.pricePerHead)
          if (!Number.isFinite(pricePerHead) || pricePerHead <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.pricePerHeadRequired,
              path: ['pricePerHead']
            })
          }
        }
      }
      // Package mixed logic
      else if (rateTypeConfig === CATEGORY_RATE_TYPE.PACKAGE_MIXED) {
        if (!data.rateType) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: validation.listing.rateTypeRequired,
            path: ['rateType']
          })
        } else if (data.rateType === RATE_TYPE.PERHOUR) {
          const pricePerHour = Number(data.pricePerHour)
          if (!Number.isFinite(pricePerHour) || pricePerHour <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.packagePriceRequired,
              path: ['pricePerHour']
            })
          }
        } else if (data.rateType === RATE_TYPE.FIXED) {
          const fixedPrice = Number(data.fixedPrice)
          if (!Number.isFinite(fixedPrice) || fixedPrice <= 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: validation.listing.packagePriceRequired,
              path: ['fixedPrice']
            })
          }
        }
      }
    }
  })
