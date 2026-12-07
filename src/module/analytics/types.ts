import type { BOOKING_STATUS } from '../bookings/constants'
import type { LISTING_TYPE } from '../listing/constants/enums'
import type { PAYMENT_STATUS } from '../notifications/constants'

export interface AnalyticsBooking {
  _id: string
  listingTitle: string
  date: string
  time?: string
  price: number
  status: BOOKING_STATUS
  paymentStatus: PAYMENT_STATUS
  createdAt: string
  listingId: {
    _id: string
    title: string
    category: string[]
    listingType: LISTING_TYPE
  }
}

export interface CustomerAnalyticsBooking extends AnalyticsBooking {
  vendorId: {
    _id: string
    name: string
    businessName?: string
  }
}

export interface VendorAnalyticsBooking extends AnalyticsBooking {
  customerId: {
    _id: string
    name: string
    email: string
  }
}

export interface CustomerAnalyticsResponse {
  averageBookings: number
  totalEvents: number
  keyMetrics: {
    totalSpent: number
    favouriteServicesCount: number
    completedEvents: number
  }
  newBookings: CustomerAnalyticsBooking[]
}

export interface VendorAnalyticsResponse {
  totalCustomers: number
  repeatCustomers: number
  averageCLV: number
  keyMetrics: {
    totalRevenue: number
    monthlyBookings: number
    averageRating: number
    repeatRate: number
  }
  newBookings: VendorAnalyticsBooking[]
}

export interface AnalyticsApiResponse {
  data: CustomerAnalyticsResponse | VendorAnalyticsResponse
  status: number
  message: string
}
