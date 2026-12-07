import strings from '@/locales/en.json'

import { FIELDS } from '../../common/constants/common'
import {
  defineFormFields,
  type FieldGroupConfig,
  type FormFieldConfig
} from '../../common/form/fieldConfig'
import { CATEGORY_OPTIONS } from '../constants/categories'
import { getServiceLocationOptions } from '../constants/deliveryRules'
import { LISTING_TYPE } from '../constants/enums'
import { getEquipmentPerItemFields } from '../constants/equipmentPricing'
import {
  getRateTypeOptions,
  PER_HEAD_EQUIPMENT_CATEGORIES,
  requiresRateTypeChoice,
  resolveRateConfig,
  showForFixed,
  showForHourly,
  showForHours,
  showForPerHead,
  withContext
} from '../constants/rateRules'
import type { CreateListingPayload, ListingFormContext } from '../types'

const { listing } = strings

export const LISTING_FORM_CONFIG: Record<
  LISTING_TYPE,
  {
    titleLabel: string
    titlePlaceholder: string
    descriptionPlaceholder: string
    minHoursLabel: string
    maxHoursLabel: string
    locationLabel: string
    deliveryLabel: string
  }
> = {
  [LISTING_TYPE.SERVICE]: {
    titleLabel: listing.form.fields.titleService,
    titlePlaceholder: listing.form.placeholders.serviceTitle,
    descriptionPlaceholder: listing.form.placeholders.serviceDescription,
    minHoursLabel: listing.form.fields.minHoursService,
    maxHoursLabel: listing.form.fields.maxHoursService,
    locationLabel: listing.form.fields.serviceArea,
    deliveryLabel: listing.form.fields.serviceLocation
  },
  [LISTING_TYPE.EQUIPMENT]: {
    titleLabel: listing.form.fields.titleEquipment,
    titlePlaceholder: listing.form.placeholders.equipmentTitle,
    descriptionPlaceholder: listing.form.placeholders.equipmentDescription,
    minHoursLabel: listing.form.fields.minHoursEquipment,
    maxHoursLabel: listing.form.fields.maxHoursEquipment,
    locationLabel: listing.form.fields.location,
    deliveryLabel: listing.form.fields.deliveryOptions
  },
  [LISTING_TYPE.PACKAGE]: {
    titleLabel: listing.form.fields.titlePackage,
    titlePlaceholder: listing.form.placeholders.packageTitle,
    descriptionPlaceholder: listing.form.placeholders.packageDescription,
    minHoursLabel: listing.form.fields.minHoursPackage,
    maxHoursLabel: listing.form.fields.maxHoursPackage,
    locationLabel: listing.form.fields.serviceArea,
    deliveryLabel: listing.form.fields.packageDelivery
  }
}

/**
 * Builds listing form fields configuration with proper hierarchy and grouping.
 * Returns an array of field groups and individual fields that can be directly
 * used with FormFieldsRenderer.
 */
export const getListingFieldsConfig = (
  listingType: LISTING_TYPE,
  context?: ListingFormContext,
  isEditing?: boolean
): readonly (
  | FormFieldConfig<CreateListingPayload>
  | FieldGroupConfig<CreateListingPayload, ListingFormContext>
)[] => {
  const formConfig = LISTING_FORM_CONFIG[listingType]
  const isPackage = listingType === LISTING_TYPE.PACKAGE
  const isEquipment = listingType === LISTING_TYPE.EQUIPMENT

  // Determine rate field label based on listing type
  let rateLabel: string
  let ratePlaceholder: string
  if (listingType === LISTING_TYPE.SERVICE) {
    rateLabel = listing.form.fields.hourlyRate
    ratePlaceholder = listing.form.placeholders.hourlyRate
  } else if (listingType === LISTING_TYPE.EQUIPMENT) {
    rateLabel = listing.form.fields.hourlyRate
    ratePlaceholder = listing.form.placeholders.hourlyRate
  } else {
    rateLabel = listing.form.fields.packagePrice
    ratePlaceholder = listing.form.placeholders.packagePrice
  }

  // Get selected category for rate logic
  const selectedCategory = context?.category?.[0] ?? ''
  const requiresRateChoice =
    selectedCategory && requiresRateTypeChoice(selectedCategory, listingType)

  // Check if equipment category uses per-item pricing (2 fields instead of 1)
  const isEquipmentPerItemPricing =
    isEquipment &&
    selectedCategory &&
    PER_HEAD_EQUIPMENT_CATEGORIES.has(selectedCategory)

  // Grid columns: per-item pricing uses 2 price fields + min/max hours (4 total); otherwise 3.
  const pricingGridCols = isEquipmentPerItemPricing
    ? 'md:grid-cols-4'
    : 'md:grid-cols-3'

  // Compute service location config once and reuse
  const serviceLocationConfig = getServiceLocationOptions(
    listingType,
    selectedCategory
  )

  const fieldGroups: FieldGroupConfig<
    CreateListingPayload,
    ListingFormContext
  >[] = [
    // Title and Category Group - 2 column grid
    {
      id: 'titleCategory',
      gridClassName: 'grid gap-4 md:grid-cols-2',
      fields: defineFormFields<CreateListingPayload>()([
        {
          name: 'title',
          kind: FIELDS.INPUT,
          label: formConfig.titleLabel,
          placeholder: formConfig.titlePlaceholder,
          isRequired: true
        },
        {
          name: 'category',
          kind: FIELDS.SELECT,
          label: listing.form.fields.category,
          placeholder: listing.form.fields.category,
          options: CATEGORY_OPTIONS(listingType).map((opt: string) => ({
            label: opt,
            value: opt
          })),
          multiple: isPackage,
          isRequired: true,
          disabled: isEditing
        }
      ])
    },
    // Description - Full span
    {
      id: 'description',
      gridClassName: 'grid gap-4 md:grid-cols-2',
      fields: defineFormFields<CreateListingPayload>()([
        {
          name: 'description',
          kind: FIELDS.TEXTAREA,
          label: listing.form.fields.description,
          placeholder: formConfig.descriptionPlaceholder,
          colSpan: 'full',
          isRequired: true
        }
      ])
    },
    // Rate Type Selection (if needed)
    ...(requiresRateChoice
      ? [
          {
            id: 'rateTypeSelection',
            gridClassName: 'grid gap-4 md:grid-cols-2',
            fields: defineFormFields<CreateListingPayload>()([
              {
                name: 'rateType',
                kind: FIELDS.RADIO,
                label: listing.form.rateType.label,
                options: getRateTypeOptions(
                  resolveRateConfig(context as ListingFormContext)
                ),
                optionClassName: '!text-sm',
                colSpan: 'full',
                isRequired: true,
                isVisible: withContext((ctx) => {
                  const cat = ctx.category?.[0] ?? ''
                  return cat
                    ? requiresRateTypeChoice(cat, ctx.listingType)
                    : false
                })
              }
            ])
          } as FieldGroupConfig<CreateListingPayload, ListingFormContext>
        ]
      : []),
    // Numeric Grid - Rate fields and Hours (conditionally shown)
    {
      id: 'numericGrid',
      gridClassName: `grid gap-4 ${pricingGridCols}`,
      wrapperClassName: 'md:col-span-2',
      fields: defineFormFields<CreateListingPayload>()([
        // Price Per Head (for per-head only categories or when perHead is selected, but not for equipment with per-item pricing)
        {
          name: 'pricePerHead',
          kind: FIELDS.INPUT,
          label: strings.bookings.modals.bookModal.pricePerHead,
          placeholder: 'Enter price per head',
          inputType: 'number',
          min: 0,
          isRequired: true,
          isVisible: withContext(showForPerHead)
        },
        // Per-item pricing fields for equipment categories
        ...(isEquipment && PER_HEAD_EQUIPMENT_CATEGORIES.has(selectedCategory)
          ? getEquipmentPerItemFields(selectedCategory).map((fieldConfig) => ({
              name: fieldConfig.name,
              kind: FIELDS.INPUT as const,
              label: fieldConfig.label,
              placeholder: fieldConfig.placeholder,
              inputType: 'number',
              min: 0,
              isRequired: true,
              isVisible: withContext((ctx) => {
                const cat = ctx.category?.[0] ?? ''
                return (
                  ctx.listingType === LISTING_TYPE.EQUIPMENT &&
                  cat === selectedCategory &&
                  PER_HEAD_EQUIPMENT_CATEGORIES.has(cat)
                )
              })
            }))
          : []),
        // Price Per Hour (for hourly categories or when hourly is selected)
        {
          name: 'pricePerHour',
          kind: FIELDS.INPUT,
          label: rateLabel,
          placeholder: ratePlaceholder,
          inputType: 'number',
          min: 1,
          isRequired: true,
          isVisible: withContext(showForHourly)
        },
        // Fixed Price (for fixed only categories or when fixed is selected)
        {
          name: 'fixedPrice',
          kind: FIELDS.INPUT,
          label: 'Fixed Price',
          placeholder: 'Enter fixed price',
          inputType: 'number',
          min: 0,
          isRequired: true,
          isVisible: withContext(showForFixed)
        },
        // Minimum Hours
        {
          name: 'minimumHours',
          kind: FIELDS.INPUT,
          label: formConfig.minHoursLabel,
          placeholder: listing.form.placeholders.minHours,
          inputType: 'number',
          min: 1,
          isRequired: true,
          isVisible: withContext(showForHours)
        },
        // Maximum Hours
        {
          name: 'maximumHours',
          kind: FIELDS.INPUT,
          label: formConfig.maxHoursLabel,
          placeholder: listing.form.placeholders.maxHours,
          inputType: 'number',
          min: 1,
          isRequired: true,
          isVisible: withContext(showForHours)
        }
        // NOTE: initialQuantity removed from listing form
      ])
    },
    // Location - Full span
    {
      id: 'location',
      gridClassName: 'grid gap-4 md:grid-cols-2',
      fields: defineFormFields<CreateListingPayload>()([
        {
          name: 'location',
          kind: FIELDS.LOCATION,
          label: formConfig.locationLabel,
          placeholder: listing.form.placeholders.location,
          colSpan: 'full',
          isRequired: true
        }
      ])
    },
    // Service Location Options - Full span (conditionally shown)
    ...(serviceLocationConfig.shouldShowField
      ? [
          {
            id: 'delivery',
            gridClassName: 'grid gap-4 md:grid-cols-2',
            fields: defineFormFields<CreateListingPayload>()([
              {
                name: 'deliveryOptions',
                kind: FIELDS.RADIO,
                label: formConfig.deliveryLabel,
                options: serviceLocationConfig.options.map((option) => ({
                  value: option.value,
                  label: option.label
                })),
                colSpan: 'full',
                isRequired: true,
                isVisible: withContext((ctx) => {
                  const cat = ctx.category?.[0] ?? ''
                  const locationConfig = getServiceLocationOptions(
                    ctx.listingType,
                    cat
                  )
                  return locationConfig.shouldShowField
                })
              }
            ])
          } as FieldGroupConfig<CreateListingPayload, ListingFormContext>
        ]
      : []),
    // Images - Full span
    {
      id: 'images',
      gridClassName: 'grid gap-4 md:grid-cols-2',
      fields: defineFormFields<CreateListingPayload>()([
        {
          name: 'images',
          kind: FIELDS.IMAGE_UPLOAD,
          label: listing.form.images.label,
          colSpan: 'full',
          isRequired: false,
          imageUpload: {
            maxFiles: 6,
            variant: 'panel'
          }
        }
      ])
    }
  ]

  return fieldGroups
}
