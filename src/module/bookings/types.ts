import type { Pagination } from '../common/types'
import type {
  DELIVERY_OPTION,
  LISTING_TYPE,
  RATE_TYPE
} from '../listing/constants/enums'
import type { ListingLocation } from '../listing/types'
import type { PAYMENT_STATUS } from '../notifications/constants'

import type { BOOKING_SORT, BOOKING_STATUS } from './constants'

export interface CalendarSession {
  id: string
  title: string
  startTime: string
  endTime: string
  status?: BOOKING_STATUS
  price?: number
  duration?: string
  specialRequests?: string
  customer?: {
    name?: string
    email?: string
    phone?: string
  }
}

export type CalendarSessionsByDate = Record<string, CalendarSession[]>

export interface BookingCustomer {
  _id: string
  name: string
  email: string
  phone: string
}

export interface BookingVendor {
  _id: string
  name: string
  email: string
  businessName: string
}

export interface BookingListing {
  _id: string
  listingType: LISTING_TYPE
  description: string
  category: string[]
  title: string
  rate: number
}

export interface Booking {
  _id: string
  customerId: BookingCustomer
  vendorId: BookingVendor
  listingId: BookingListing
  listingTitle: string
  listingDescription: string
  listingDeliveryOptions: DELIVERY_OPTION
  listingCategory: string[]
  listingLocation: ListingLocation
  customerAddress: ListingLocation
  specialRequests?: string
  listingRateType?: RATE_TYPE
  perHeadCounts?: Record<string, number>
  __v: number
  date: string
  time: string
  duration: string
  price: number
  status?: BOOKING_STATUS
  isPaid: boolean
  paymentStatus?: PAYMENT_STATUS
  paymentId?: string
  createdAt: string
  updatedAt: string
}

export interface BookingCount {
  activeBookings: number
  totalBookings: number
  urgentBookings: number
}

export interface BookingsData {
  bookings: Booking[]
  counts: BookingCount
  pagination: Pagination
}

export interface GetBookingsApiResponse {
  data: BookingsData
  status: number
  message: string
}

export interface GetBookingsFilters {
  page?: number
  limit?: number
  vendorId?: string
  customerId?: string
  date?: string
  status?: BOOKING_STATUS
  search?: string
  sort?: BOOKING_SORT
  excludeNewRequests?: boolean
}

export interface MonthWiseBookingPayload {
  month: string
  year: number
}

export interface MonthWiseBookingsData {
  dateCounts: {
    date: string
    count: number
  }[]
  month: number
  year: number
  totalBookings: number
}

export interface MonthWiseBookingsApiResponse {
  data: MonthWiseBookingsData
  status: number
  message: string
}

export interface CreateBookingPayload {
  listingId: string
  rateType: RATE_TYPE
  date: string
  customerAddress: ListingLocation
  price: number
  time?: string
  duration?: string
  perHeadCounts?: Record<string, number>
  specialRequests?: string
  isPaid?: boolean
  status?: BOOKING_STATUS
}

export interface CreateBookingApiResponse {
  data: Booking
  status: number
  message: string
}

export interface CreateBookingCheckoutPayload {
  bookingId: string
}

export interface CreateBookingCheckoutApiResponse {
  data: {
    url: string
    sessionId: string
  }
  status: number
  message: string
}

export interface UpdateBookingPayload {
  date: string
  time: string
  duration: string
  specialRequests: string
  price: number
  isPaid: boolean
  status: BOOKING_STATUS
}

export interface UpdateBookingApiResponse {
  data: Booking
  status: number
  message: string
}

export interface UseBookingsParams {
  page: number
  limit: number
  search?: string
  sort?: GetBookingsFilters['sort']
  status?: GetBookingsFilters['status']
  excludeNewRequests?: boolean
}

export interface UseBookingsResult {
  isLoading: boolean
  data?: BookingsData
  pagination?: BookingsData['pagination']
}

export interface UpdateBookingVariables {
  bookingId: string
  payload: UpdateBookingPayload
}

export interface UseVendorBookingsCalendarResult {
  isLoading: boolean
  data?: BookingsData
  sessionsByDate: CalendarSessionsByDate
  pagination?: BookingsData['pagination']
}
