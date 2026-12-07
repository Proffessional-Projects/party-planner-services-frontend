import type { Pagination } from '@/module/common/types'

import type { NotificationType, PAYMENT_STATUS } from './constants'

export interface BookingConfirmedNotificationData {
  bookingId?: string
  listingId?: string
  listingTitle?: string
  customerName?: string
  vendorName?: string
  date: string
  time?: string
  price: number
  paymentStatus?: PAYMENT_STATUS
  paymentId?: string
}

/** Data shape for dispute_opened and dispute_refunded notifications. */
export interface DisputeNotificationData {
  disputeId?: string
  bookingId?: string
  bookingTitle?: string
  /** API typo: sometimes returned as lisitingTitle */
  lisitingTitle?: string
  vendorName?: string
  customerName?: string
  refundAmount?: number
  customerComments?: string
}

export type NotificationData =
  | BookingConfirmedNotificationData
  | DisputeNotificationData
  | null

export interface NotificationResponse {
  _id: string
  userId: string
  senderId?: string | null
  type: NotificationType
  message: string
  isRead: boolean
  title?: string | null
  data?: NotificationData
  isDeleted?: boolean
  readAt?: string | null
  roomId?: string | null
  createdAt: string
  updatedAt: string
  __v?: number
  sender?: { id: string; name: string } | null
}

export interface PaginatedNotificationsResponse {
  data: {
    notifications: NotificationResponse[]
    pagination: Pagination
  }
  status: number
  message: string
}

export interface UnreadCountResponse {
  data: { userId: string; unreadCount: number }
  status: number
  message: string
}
