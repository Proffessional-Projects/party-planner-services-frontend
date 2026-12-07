import dayjs from 'dayjs'

import strings from '@/locales/en.json'
import { FALLBACK_IMAGE_URL } from '@/module/listing/constants/listingCards'

import {
  BOOKING_MODAL_MODE,
  type BookingModalFormValues
} from '../bookings/constants'
import type { PresignDownloadRequest } from '../media/types'

import type { AddToCartPayload, CartItem, UpdateCartItemPayload } from './types'

const { bookings, common } = strings

export type GroupedCartItems = Record<
  string,
  {
    vendorId: string
    vendorName: string
    vendorAvatar?: string | PresignDownloadRequest | undefined
    items: Array<{
      cartItem: CartItem
      imageUrl: string
    }>
    subtotal: number
  }
>

export const groupCartItemsByVendor = (
  cartItems: CartItem[]
): GroupedCartItems => {
  const grouped: GroupedCartItems = {}

  cartItems.forEach((item) => {
    const vendor =
      typeof item.listingId.vendorId === 'string'
        ? {
            vendorId: item.listingId.vendorId,
            vendorName: item.listingId.vendorName,
            vendorAvatar: item.listingId.vendorAvatar
          }
        : {
            vendorId: item.listingId.vendorId._id,
            vendorName: item.listingId.vendorId.name || 'Unknown Vendor',
            vendorAvatar: item.listingId.vendorId.avatarUrl
          }

    if (!grouped[vendor.vendorId]) {
      grouped[vendor.vendorId] = {
        vendorId: vendor.vendorId,
        vendorName: vendor.vendorName,
        vendorAvatar: vendor.vendorAvatar,
        items: [],
        subtotal: 0
      }
    }

    grouped[vendor.vendorId].items.push({
      cartItem: item,
      imageUrl: FALLBACK_IMAGE_URL
    })

    grouped[vendor.vendorId].subtotal += item.price
  })

  return grouped
}

/** Unique by (folderName, fileName) so one bulk request has no duplicate fileNames. */
export const getAllUniqueImages = (
  cartItems: CartItem[]
): Array<{ folderName: string; fileName: string }> => {
  const imageMap = new Map<string, { folderName: string; fileName: string }>()
  cartItems.forEach((item) => {
    const { images } = item.listingId
    if (images && images.length > 0) {
      const [firstImage] = images
      const key = `${firstImage.folderName ?? ''}-${firstImage.fileName}`
      if (!imageMap.has(key)) {
        imageMap.set(key, firstImage)
      }
    }
  })
  return Array.from(imageMap.values())
}

export const getAllUniqueVendorAvatars = (
  cartItems: CartItem[]
): Array<{ folderName: string; fileName: string }> => {
  const avatarMap = new Map<string, { folderName: string; fileName: string }>()
  cartItems.forEach((item) => {
    const { vendorAvatar } = item.listingId
    if (vendorAvatar?.fileName && vendorAvatar.folderName) {
      const vendorId =
        typeof item.listingId.vendorId === 'string'
          ? item.listingId.vendorId
          : item.listingId.vendorId._id
      const key = `${vendorId}-${vendorAvatar.fileName}`
      if (!avatarMap.has(key)) {
        avatarMap.set(key, {
          fileName: vendorAvatar.fileName,
          folderName: vendorAvatar.folderName
        })
      }
    }
  })
  return Array.from(avatarMap.values())
}

export const mapImagesToCartItems = (
  groupedItems: GroupedCartItems,
  imageUrls: Array<{ url: string }> | undefined,
  allImages: Array<{ folderName: string; fileName: string }>,
  avatarUrls?: Array<{ url: string }>,
  allAvatars?: Array<{ folderName: string; fileName: string }>
): Record<
  string,
  {
    vendorId: string
    vendorName: string
    vendorAvatar?: string
    items: Array<{
      cartItem: CartItem
      imageUrl: string
    }>
    subtotal: number
  }
> => {
  const updatedGrouped = { ...groupedItems }

  Object.keys(updatedGrouped).forEach((vendorId) => {
    const vendorGroup = updatedGrouped[vendorId]

    // Map vendor avatar URL
    if (
      vendorGroup.vendorAvatar &&
      typeof vendorGroup.vendorAvatar === 'object' &&
      'fileName' in vendorGroup.vendorAvatar &&
      allAvatars &&
      avatarUrls
    ) {
      const avatarMediaFile = vendorGroup.vendorAvatar as {
        folderName: string
        fileName: string
      }
      const avatarIndex = allAvatars.findIndex(
        (avatar) =>
          avatar.fileName === avatarMediaFile.fileName &&
          avatar.folderName === avatarMediaFile.folderName
      )
      if (avatarIndex !== -1 && avatarUrls[avatarIndex]?.url) {
        vendorGroup.vendorAvatar = avatarUrls[avatarIndex].url
      } else {
        vendorGroup.vendorAvatar = undefined
      }
    }

    // Map listing images
    vendorGroup.items = vendorGroup.items.map((item) => {
      const { cartItem } = item
      const { images } = cartItem.listingId
      if (images && images.length > 0) {
        const [firstImage] = images
        const imageIndex = allImages.findIndex(
          (img) =>
            img.fileName === firstImage.fileName &&
            img.folderName === firstImage.folderName
        )
        const imageUrl = imageUrls?.[imageIndex]?.url || FALLBACK_IMAGE_URL
        return { ...item, imageUrl }
      }
      return item
    })
  })

  return updatedGrouped as Record<
    string,
    {
      vendorId: string
      vendorName: string
      vendorAvatar?: string
      items: Array<{
        cartItem: CartItem
        imageUrl: string
      }>
      subtotal: number
    }
  >
}

// TODO: Will update calculations for platform fee and estimated tax after confirmation
export const calculateCartTotals = (cartItems: CartItem[]) => {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0)
  const total = subtotal

  return {
    subtotal,
    total
  }
}

export const buildCartPayload = (payload: AddToCartPayload) => ({
  listingId: payload.listingId,
  rateType: payload.rateType,
  date: payload.date,
  ...(payload.time && { time: payload.time }),
  ...(payload.duration && { duration: payload.duration }),
  ...(payload.perHeadCounts && { perHeadCounts: payload.perHeadCounts }),
  customerAddress: payload.customerAddress,
  ...(payload.specialRequests && {
    specialRequests: payload.specialRequests
  }),
  price: payload.price
})

export const buildUpdateCartPayload = (payload: UpdateCartItemPayload) => ({
  date: payload.date,
  ...(payload.time && { time: payload.time }),
  ...(payload.duration && { duration: payload.duration }),
  ...(payload.perHeadCounts && { perHeadCounts: payload.perHeadCounts }),
  customerAddress: payload.customerAddress,
  ...(payload.specialRequests && {
    specialRequests: payload.specialRequests
  }),
  price: payload.price
})

export const getPrimaryButtonConfig = (mode: BOOKING_MODAL_MODE) => {
  switch (mode) {
    case BOOKING_MODAL_MODE.EDIT_CART_ITEM:
      return common.cart.editCartItem
    case BOOKING_MODAL_MODE.ADD_TO_CART:
      return common.card.addToCart
    default:
      return bookings.modals.bookModal.bookNow
  }
}

export const prefillBookingFormFromCartItem = (
  cartItem: CartItem
): {
  values: BookingModalFormValues
  date?: Date
} => {
  const date = cartItem.date ? dayjs(cartItem.date).toDate() : undefined

  return {
    date,
    values: {
      startTime: cartItem.time || '',
      duration: cartItem.duration || '',
      address: cartItem.customerAddress
        ? {
            address: cartItem.customerAddress.address,
            latitude: cartItem.customerAddress.latitude,
            longitude: cartItem.customerAddress.longitude
          }
        : undefined,
      specialRequests: cartItem.specialRequests || '',
      ...(cartItem.perHeadCounts && {
        numberOfHeads: Number(cartItem.perHeadCounts.head) || undefined,
        numberOfTables: Number(cartItem.perHeadCounts.table) || undefined,
        numberOfSeatings: Number(cartItem.perHeadCounts.chair) || undefined,
        numberOfTableLinens:
          Number(cartItem.perHeadCounts.tableLinens) || undefined,
        numberOfPersonLinens:
          Number(cartItem.perHeadCounts.personLinens) || undefined,
        numberOfTents: Number(cartItem.perHeadCounts.tent) || undefined,
        numberOfCanopies: Number(cartItem.perHeadCounts.canopy) || undefined,
        numberOfSpeakers: Number(cartItem.perHeadCounts.speaker) || undefined,
        numberOfMicrophones:
          Number(cartItem.perHeadCounts.microphone) || undefined,
        numberOfStages: Number(cartItem.perHeadCounts.stage) || undefined,
        numberOfFlooring: Number(cartItem.perHeadCounts.flooring) || undefined
      })
    }
  }
}
