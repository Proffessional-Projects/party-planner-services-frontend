import type { Pagination } from '../common/types'
import type { LISTING_TYPE } from '../listing/constants/enums'
import type { ListingLocation } from '../listing/types'

import type { DISPUTE_SORT, DISPUTE_STATUS } from './constants'

export interface DisputeCustomer {
  _id: string
  name: string
  email: string
  phone: string
}

export interface DisputeVendor {
  _id: string
  name: string
  email: string
  businessName: string
  phone?: string
}

export interface DisputeBooking {
  _id: string
  listingTitle: string
  price: number
  date: string
  status: string
  paymentStatus: string
  time?: string
  duration?: string
  listingDescription?: string
  listingDeliveryOptions?: string
  listingCategory?: string[]
  listingLocation?: ListingLocation
  customerAddress?: ListingLocation
  specialRequests?: string
  listingRateType?: string
  isPaid?: boolean
  paymentId?: string
  listingId?: {
    _id: string
    title: string
    category: string | string[]
    listingType: LISTING_TYPE
    rate: number
  }
}

export interface DisputeResolvedBy {
  _id: string
  name: string
  email: string
}

export interface Dispute {
  _id: string
  bookingId: DisputeBooking
  customerId: DisputeCustomer
  vendorId: DisputeVendor
  comments: string
  status: DISPUTE_STATUS
  adminNotes?: string
  resolution?: string
  resolvedAt?: string
  resolvedBy?: DisputeResolvedBy | string | null
  isRefunded: boolean
  refundId?: string
  refundAmount?: number
  refundedAt?: string
  disputeDeadline: string
  createdAt: string
  updatedAt: string
}

export interface DisputeCounts {
  total: number
  open: number
  underReview: number
  resolved: number
  refunded: number
  closed: number
}

export interface DisputesData {
  disputes: Dispute[]
  counts: DisputeCounts
  pagination: Pagination
}

export interface EligibilityRemainingTime {
  hours: number
  minutes: number
  totalMs: number
}

export interface EligibilityResponse {
  eligible: boolean
  disputeDeadline?: string
  remainingTime?: EligibilityRemainingTime
  disputeWindowDays: number
  reason?: string
  existingDisputeId?: string
  completedAt?: string
}

export interface CreateDisputePayload {
  bookingId: string
  comments: string
}

export interface UpdateDisputePayload {
  status?: DISPUTE_STATUS
  adminNotes?: string
}

export interface ResolveDisputePayload {
  resolution: string
  adminNotes?: string
}

export interface RefundDisputePayload {
  refundAmount?: number
  resolution: string
  adminNotes?: string
}

export interface GetDisputesFilters {
  page?: number
  limit?: number
  status?: DISPUTE_STATUS
  vendorId?: string
  customerId?: string
  bookingId?: string
  sort?: DISPUTE_SORT
  search?: string
}

export interface CreateDisputeApiResponse {
  data: Dispute
}

export interface GetDisputesApiResponse {
  data: DisputesData
}

export interface GetEligibilityApiResponse {
  data: EligibilityResponse
}
