import type { RATE_TYPE } from '../listing/constants/enums'
import type { ListingLocation } from '../listing/types'
import type { PresignDownloadRequest } from '../media/types'

export interface AddToCartPayload {
  listingId: string
  rateType: RATE_TYPE
  date: string
  customerAddress: ListingLocation
  price: number
  time?: string
  duration?: string
  perHeadCounts?: Record<string, number>
  specialRequests?: string
}

export interface AddToCartApiResponse {
  data: {
    _id: string
    listingId: string
    [key: string]: unknown
  }
  status: number
  message: string
}

export interface CartCountResponse {
  data: {
    count: number
  }
  status: number
  message: string
}

export interface CartItem {
  _id: string
  userId: string
  listingId: {
    _id: string
    vendorId: string | { _id: string; name: string; avatarUrl?: string }
    vendorName: string
    vendorAvatar?: PresignDownloadRequest
    listingType: string
    category: string[]
    description: string
    title: string
    images: Array<{
      folderName: string
      fileName: string
    }>
    rateType: RATE_TYPE
    rate?: number
  }
  rateType: RATE_TYPE
  date: string
  time?: string
  duration?: string
  perHeadCounts?: Record<string, string | number>
  customerAddress: ListingLocation
  specialRequests?: string
  price: number
  createdAt: string
  updatedAt: string
  __v: number
}

export interface CartResponse {
  data: CartItem[]
  status: number
  message: string
}

export interface BookAllCartItemsPayload {
  cartItemIds: string[]
}

export interface BookAllCartItemsApiResponse {
  data: unknown
  status: number
  message: string
}

export interface UpdateCartItemPayload {
  date: string
  time?: string
  duration?: string
  perHeadCounts?: Record<string, number>
  customerAddress: ListingLocation
  specialRequests?: string
  price: number
}

export interface UpdateCartItemApiResponse {
  data: {
    _id: string
    listingId: string
    [key: string]: unknown
  }
  status: number
  message: string
}
