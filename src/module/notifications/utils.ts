import strings from '@/locales/en.json'
import { NotificationType, PAYMENT_STATUS } from '@/module/notifications/enums'
import type {
  BookingConfirmedNotificationData,
  DisputeNotificationData
} from '@/module/notifications/types'
import { ROUTES } from '@/routes'

import { USER_STATUS } from '../admin/constant'
import { BOOKING_STATUS } from '../bookings/constants'
import { USER_ROLE } from '../common/constants/common'
import { DISPUTE_STATUS } from '../dispute/constants'
import { LISTING_STATUS } from '../listing/constants/enums'

const { notifications } = strings

export interface NotificationNavigation {
  to: string
  label: string
}

const buildPath = (path: string, params?: Record<string, string>): string => {
  if (!params || Object.keys(params).length === 0) return path
  const search = new URLSearchParams(params).toString()
  return `${path}?${search}`
}

/** Returns navigation target and button label for each notification type (for use in CTAs). */
export function getNotificationNavigation(
  type: NotificationType,
  role: USER_ROLE
): NotificationNavigation | null {
  switch (type) {
    case NotificationType.BOOKING_CREATED:
      return {
        to: ROUTES.DASHBOARD_NEW_REQUESTS,
        label: notifications.viewRequests
      }
    case NotificationType.BOOKING_CONFIRMED:
      return null
    case NotificationType.BOOKING_COMPLETED:
      return {
        to: buildPath(ROUTES.DASHBOARD_MY_EVENTS, {
          status: BOOKING_STATUS.DELIVERED
        }),
        label: notifications.viewEvents
      }
    case NotificationType.LISTING_APPROVED:
      return {
        to: buildPath(ROUTES.DASHBOARD_LISTINGS, {
          status: LISTING_STATUS.APPROVED
        }),
        label: notifications.viewListings
      }
    case NotificationType.LISTING_REJECTED:
      return {
        to: buildPath(ROUTES.DASHBOARD_LISTINGS, {
          status: LISTING_STATUS.REJECTED
        }),
        label: notifications.viewListings
      }
    case NotificationType.LISTING_SUSPENDED:
      return {
        to: buildPath(ROUTES.DASHBOARD_LISTINGS, {
          status: LISTING_STATUS.SUSPENDED
        }),
        label: notifications.viewListings
      }
    case NotificationType.ADMIN_NEW_USER_REGISTERED:
      return {
        to: buildPath(ROUTES.DASHBOARD_USERS, {
          tab: 'customer',
          status: USER_STATUS.UNAPPROVED
        }),
        label: notifications.viewUsers
      }
    case NotificationType.ADMIN_NEW_VENDOR_REGISTERED:
      return {
        to: buildPath(ROUTES.DASHBOARD_USERS, {
          tab: 'vendor',
          status: USER_STATUS.UNAPPROVED
        }),
        label: notifications.viewUsers
      }
    case NotificationType.ADMIN_VENDOR_PROFILE_UPDATED:
      return { to: ROUTES.DASHBOARD_USERS, label: notifications.viewUsers }
    case NotificationType.ADMIN_NEW_LISTING_CREATED:
      return {
        to: buildPath(ROUTES.DASHBOARD_LISTING_MANAGEMENT, {
          status: LISTING_STATUS.PENDING
        }),
        label: notifications.viewListings
      }
    case NotificationType.DISPUTE_OPENED:
      return {
        to: buildPath(ROUTES.DASHBOARD_BOOKINGS, {
          status: BOOKING_STATUS.IN_DISPUTE
        }),
        label: notifications.viewBookings
      }
    case NotificationType.DISPUTE_RESOLVED:
      return {
        to: buildPath(
          role === USER_ROLE.CUSTOMER
            ? ROUTES.DASHBOARD_MY_EVENTS
            : ROUTES.DASHBOARD_BOOKINGS,
          {
            status: BOOKING_STATUS.DISPUTE_RESOLVED
          }
        ),
        label:
          role === USER_ROLE.CUSTOMER
            ? notifications.viewEvents
            : notifications.viewBookings
      }
    case NotificationType.DISPUTE_REFUNDED:
      return {
        to: buildPath(
          role === USER_ROLE.CUSTOMER
            ? ROUTES.DASHBOARD_MY_EVENTS
            : ROUTES.DASHBOARD_BOOKINGS,
          {
            status: BOOKING_STATUS.REFUNDED
          }
        ),
        label:
          role === USER_ROLE.CUSTOMER
            ? notifications.viewEvents
            : notifications.viewBookings
      }
    case NotificationType.ADMIN_DISPUTE_OPENED:
      return {
        to: buildPath(ROUTES.DASHBOARD_DISPUTES, {
          status: DISPUTE_STATUS.OPEN
        }),
        label: notifications.viewDisputes
      }
    default:
      return null
  }
}

const hasValidPaymentStatus = (paymentStatus: unknown) =>
  paymentStatus === undefined ||
  paymentStatus === PAYMENT_STATUS.PENDING ||
  paymentStatus === PAYMENT_STATUS.PAID ||
  paymentStatus === PAYMENT_STATUS.FAILED

const hasValidPaymentId = (paymentId: unknown) =>
  paymentId === undefined ||
  (typeof paymentId === 'string' && paymentId.length > 0)

export const isBookingCreatedNotificationData = (
  data: unknown
): data is BookingConfirmedNotificationData => {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>

  return (
    typeof d.bookingId === 'string' &&
    typeof d.listingTitle === 'string' &&
    typeof d.date === 'string' &&
    typeof d.price === 'number' &&
    hasValidPaymentStatus(d.paymentStatus) &&
    hasValidPaymentId(d.paymentId)
  )
}

export const isBookingConfirmedNotificationData = (
  data: unknown
): data is BookingConfirmedNotificationData => {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>

  return (
    typeof d.bookingId === 'string' &&
    typeof d.listingTitle === 'string' &&
    typeof d.date === 'string' &&
    typeof d.price === 'number' &&
    hasValidPaymentStatus(d.paymentStatus) &&
    hasValidPaymentId(d.paymentId)
  )
}

export const isDisputeNotificationData = (
  data: unknown
): data is DisputeNotificationData => {
  if (!data || typeof data !== 'object') return false
  const d = data as Record<string, unknown>
  return typeof d.disputeId === 'string'
}
