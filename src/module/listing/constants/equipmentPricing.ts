import strings from '@/locales/en.json'

import type { CreateListingPayload } from '../types'

import { CATEGORIES } from './categories'

const { listing } = strings

/**
 * Equipment pricing field configurations
 * Data-driven approach instead of switch statements
 */
export const EQUIPMENT_PRICING_FIELDS: Record<
  string,
  Array<{
    name: keyof CreateListingPayload
    label: string
    placeholder: string
  }>
> = {
  [CATEGORIES.TABLES_SEATING]: [
    {
      name: 'pricePerTable',
      label: listing.form.equipmentPricing.labels.pricePerTable,
      placeholder: listing.form.equipmentPricing.placeholders.pricePerTable
    },
    {
      name: 'pricePerSeating',
      label: listing.form.equipmentPricing.labels.pricePerSeating,
      placeholder: listing.form.equipmentPricing.placeholders.pricePerSeating
    }
  ],
  [CATEGORIES.LINENS_TABLEWARE]: [
    {
      name: 'pricePerTableLinens',
      label: listing.form.equipmentPricing.labels.pricePerTableLinens,
      placeholder:
        listing.form.equipmentPricing.placeholders.pricePerTableLinens
    },
    {
      name: 'pricePerPersonLinens',
      label: listing.form.equipmentPricing.labels.pricePerPersonLinens,
      placeholder:
        listing.form.equipmentPricing.placeholders.pricePerPersonLinens
    }
  ],
  [CATEGORIES.TENTS_CANOPIES]: [
    {
      name: 'pricePerTent',
      label: listing.form.equipmentPricing.labels.pricePerTent,
      placeholder: listing.form.equipmentPricing.placeholders.pricePerTent
    },
    {
      name: 'pricePerCanopy',
      label: listing.form.equipmentPricing.labels.pricePerCanopy,
      placeholder: listing.form.equipmentPricing.placeholders.pricePerCanopy
    }
  ],
  [CATEGORIES.SOUND_AV]: [
    {
      name: 'pricePerSpeaker',
      label: listing.form.equipmentPricing.labels.pricePerSpeaker,
      placeholder: listing.form.equipmentPricing.placeholders.pricePerSpeaker
    },
    {
      name: 'pricePerMicrophone',
      label: listing.form.equipmentPricing.labels.pricePerMicrophone,
      placeholder: listing.form.equipmentPricing.placeholders.pricePerMicrophone
    }
  ],
  [CATEGORIES.STAGING_FLOORING]: [
    {
      name: 'pricePerStage',
      label: listing.form.equipmentPricing.labels.pricePerStage,
      placeholder: listing.form.equipmentPricing.placeholders.pricePerStage
    },
    {
      name: 'pricePerFlooring',
      label: listing.form.equipmentPricing.labels.pricePerFlooring,
      placeholder: listing.form.equipmentPricing.placeholders.pricePerFlooring
    }
  ]
}

/**
 * Gets per-item price fields configuration for equipment categories
 */
export const getEquipmentPerItemFields = (
  category: string
): Array<{
  name: keyof CreateListingPayload
  label: string
  placeholder: string
}> => {
  return EQUIPMENT_PRICING_FIELDS[category] ?? []
}

/**
 * Equipment per-item pricing keys in perHeadPrices
 */
export const EQUIPMENT_PER_ITEM_KEYS = [
  'table',
  'chair',
  'tableLinens',
  'personLinens',
  'tent',
  'canopy',
  'speaker',
  'microphone',
  'stage',
  'flooring'
]

/**
 * Mapping from perHeadPrices keys to form field names
 */
export const EQUIPMENT_PRICE_MAPPINGS: Array<
  [perHeadKey: string, fieldName: keyof CreateListingPayload]
> = [
  ['table', 'pricePerTable'],
  ['chair', 'pricePerSeating'],
  ['tableLinens', 'pricePerTableLinens'],
  ['personLinens', 'pricePerPersonLinens'],
  ['tent', 'pricePerTent'],
  ['canopy', 'pricePerCanopy'],
  ['speaker', 'pricePerSpeaker'],
  ['microphone', 'pricePerMicrophone'],
  ['stage', 'pricePerStage'],
  ['flooring', 'pricePerFlooring']
]
