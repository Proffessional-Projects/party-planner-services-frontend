import strings from '@/locales/en.json'

import { BOOKING_STATUS } from '../bookings/constants'
import { formatDate } from '../common/utils/dateTime'
import type {
  CustomerInsightsStatId,
  DashboardAnalyticsStatId,
  DashboardOverviewStatId
} from '../dashboard/constants'

import type {
  CustomerAnalyticsResponse,
  VendorAnalyticsResponse
} from './types'

const { analyticsSection } = strings

// Stat label and helper text maps
export const CUSTOMER_INSIGHT_LABELS: Record<CustomerInsightsStatId, string> = {
  averageBooking: analyticsSection.customerInsights.averageBooking.label,
  totalEvents: analyticsSection.customerInsights.totalEvents.label,
  favouriteServices: analyticsSection.customerInsights.favouriteServices.label
}

export const CUSTOMER_INSIGHT_HELPERS: Record<CustomerInsightsStatId, string> =
  {
    averageBooking: analyticsSection.customerInsights.averageBooking.helperText,
    totalEvents: analyticsSection.customerInsights.totalEvents.helperText,
    favouriteServices:
      analyticsSection.customerInsights.favouriteServices.helperText
  }

// Pure transformation helpers
export const buildVendorStats = (
  data: VendorAnalyticsResponse
): Record<DashboardAnalyticsStatId, string> => ({
  totalCustomers: data.totalCustomers.toString(),
  repeatCustomers: data.repeatCustomers.toString(),
  averageClv: `$${data.averageCLV.toFixed(2)}`,
  completedEvents: data.keyMetrics.monthlyBookings.toString()
})

export const buildCustomerStats = (
  data: CustomerAnalyticsResponse
): Record<CustomerInsightsStatId, string> => {
  return {
    averageBooking: String(data.averageBookings),
    totalEvents: data.totalEvents.toString(),
    favouriteServices: data.keyMetrics.favouriteServicesCount.toString()
  }
}

const formatMonthKey = (monthKey: string): string =>
  new Date(`${monthKey}-01`).toLocaleString('default', {
    month: 'long',
    year: 'numeric'
  })

export const buildVendorMonthlyPerformance = (
  data: VendorAnalyticsResponse
): Array<{
  id: string
  title: string
  meta: string
  revenue: string
}> => {
  const byMonth = data.newBookings.reduce<
    Record<string, { count: number; revenue: number; customers: Set<string> }>
  >((acc, booking) => {
    const key = booking.date.slice(0, 7)

    acc[key] ??= { count: 0, revenue: 0, customers: new Set() }
    acc[key].count++

    if (booking.paymentStatus === 'paid') {
      acc[key].revenue += booking.price
    }

    if (booking.customerId?._id) {
      acc[key].customers.add(booking.customerId._id)
    }

    return acc
  }, {})

  return Object.entries(byMonth).map(([key, data]) => ({
    id: `mp-${key}`,
    title: formatMonthKey(key),
    meta: `${data.count} bookings • ${data.customers.size} customers`,
    revenue: `$${data.revenue.toFixed(2)}`
  }))
}

export const buildCustomerMonthlyPerformance = (
  data: CustomerAnalyticsResponse
): Array<{
  id: string
  title: string
  meta: string
  revenue: string
}> => {
  const byMonth = data.newBookings.reduce<
    Record<string, { count: number; spent: number }>
  >((acc, booking) => {
    const key = booking.date.slice(0, 7)

    acc[key] ??= { count: 0, spent: 0 }
    acc[key].count++

    if (booking.paymentStatus === 'paid') {
      acc[key].spent += booking.price
    }

    return acc
  }, {})

  return Object.entries(byMonth).map(([key, data]) => ({
    id: `mp-${key}`,
    title: formatMonthKey(key),
    meta: `${data.count} bookings`,
    revenue: `$${data.spent.toFixed(2)}`
  }))
}

// Overview section transformation helpers
export const buildVendorOverviewStats = (
  data: VendorAnalyticsResponse
): Record<DashboardOverviewStatId, string> => ({
  totalRevenue: `$${data.keyMetrics.totalRevenue.toFixed(2)}`,
  thisMonth: data.keyMetrics.monthlyBookings.toString(),
  averageRating: data.keyMetrics.averageRating.toFixed(1),
  repeatRate: `${data.keyMetrics.repeatRate.toFixed(1)}%`
})

export const buildCustomerOverviewStats = (
  data: CustomerAnalyticsResponse
): Record<DashboardOverviewStatId, string> => ({
  totalRevenue: `$${data.keyMetrics.totalSpent.toFixed(2)}`,
  thisMonth: data.totalEvents.toString(),
  averageRating: data.averageBookings.toFixed(1),
  repeatRate: `${data.keyMetrics.completedEvents}`
})

export const buildPendingRequests = (
  data: VendorAnalyticsResponse
): Array<{
  id: string
  title: string
  meta: string
}> =>
  data.newBookings
    .filter((booking) => booking.status === BOOKING_STATUS.NEW_REQUESTS)
    .slice(0, 5)
    .map((booking) => ({
      id: booking._id,
      title: booking.listingTitle,
      meta: `${booking.customerId.name} • ${formatDate(booking.date)}`
    }))

export const buildUpcomingEvents = (
  data: CustomerAnalyticsResponse
): Array<{
  id: string
  title: string
  meta: string
  amount: string
}> =>
  data.newBookings
    .filter(
      (booking) =>
        booking.status === BOOKING_STATUS.CONFIRMED ||
        booking.status === BOOKING_STATUS.NEW_REQUESTS
    )
    .slice(0, 5)
    .map((booking) => ({
      id: booking._id,
      title: booking.listingTitle,
      meta: `${
        booking.vendorId.businessName || booking.vendorId.name
      } • ${formatDate(booking.date)}`,
      amount: `$${booking.price.toFixed(2)}`
    }))
