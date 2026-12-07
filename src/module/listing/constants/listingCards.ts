import React from 'react'
import {
  Music2,
  PackageOpen,
  Pencil,
  Power,
  Settings,
  Trash2
} from 'lucide-react'

import strings from '@/locales/en.json'

import type { DropdownMenuItemShape } from '../../common/types'
import type { CreateListingResponse } from '../types'

import { LISTING_TYPE } from './enums'

const { listing, common } = strings

export const PRICE_MIN = 0
export const PRICE_MAX = 2000

export const FALLBACK_IMAGE_URL =
  'https://placehold.co/600x400/EEF2F7/9CA3AF?text=Listing+image'

export const LISTING_CREATION_CARDS = [
  {
    type: LISTING_TYPE.SERVICE,
    title: listing.creation.cards.serviceTitle,
    description: listing.creation.cards.serviceDescription,
    icon: Music2
  },
  {
    type: LISTING_TYPE.EQUIPMENT,
    title: listing.creation.cards.equipmentTitle,
    description: listing.creation.cards.equipmentDescription,
    icon: Settings
  },
  {
    type: LISTING_TYPE.PACKAGE,
    title: listing.creation.cards.packageTitle,
    description: listing.creation.cards.packageDescription,
    icon: PackageOpen
  }
]

interface BuildListingCardMenuItemsParams {
  listing: CreateListingResponse
  onEditListing?: (listing: CreateListingResponse) => void
  onToggleListingStatus?: (listing: CreateListingResponse) => void
  onDeleteListing?: (listing: CreateListingResponse) => void
}

export const buildListingCardMenuItems = ({
  listing: listingItem,
  onEditListing,
  onToggleListingStatus,
  onDeleteListing
}: BuildListingCardMenuItemsParams): DropdownMenuItemShape[] => [
  {
    key: 'edit',
    label: common.card.editListing,
    icon: React.createElement(Pencil, { className: 'size-4' }),
    onClick: () => onEditListing?.(listingItem)
  },
  {
    key: 'deactivate',
    label: listingItem.isActive
      ? common.card.deactivateListing
      : common.card.activateListing,
    icon: React.createElement(Power, { className: 'size-4' }),
    onClick: () => onToggleListingStatus?.(listingItem)
  },
  {
    key: 'delete',
    label: common.delete,
    icon: React.createElement(Trash2, { className: 'size-4' }),
    onClick: () => onDeleteListing?.(listingItem),
    isDestructive: true
  }
]
