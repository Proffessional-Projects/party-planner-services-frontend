import {
  AlertCircle,
  BellRing,
  CalendarCheck2,
  CalendarPlus
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { type NotificationResponse } from '@/module/notifications/types'
import { getNotificationNavigation } from '@/module/notifications/utils'

export { NotificationType, PAYMENT_STATUS } from './enums'
import type { USER_ROLE } from '../common/constants/common'

import { NotificationType } from './enums'

export enum NotificationTabKey {
  ALL = 'all',
  UNREAD = 'unread',
  READ = 'read'
}

export const READ_TABS: { key: NotificationTabKey; label: string }[] = [
  { key: NotificationTabKey.ALL, label: 'All' },
  { key: NotificationTabKey.UNREAD, label: 'Unread' },
  { key: NotificationTabKey.READ, label: 'Read' }
]

// Back-compat placeholder export used by some components.
// Prefer `getPrimaryButtonConfig` from `constants/notification.ts`.
export const PAYMENT_NOTIFICATION_TYPES: NotificationType[] = []

export function getPrimaryButtonConfig(
  n: NotificationResponse,
  role: USER_ROLE
): NotificationCtaConfig | null {
  const nav = getNotificationNavigation(n.type, role)
  if (!nav) return null

  return {
    label: nav.label,
    kind: 'internal',
    to: nav.to,
    className: cn('bg-neutral-100 text-neutral-700 hover:bg-neutral-200')
  }
}

export function getNotificationIconStyles(type: NotificationType) {
  switch (type) {
    case NotificationType.BOOKING_CREATED:
      return {
        bg: 'bg-amber-100',
        fg: 'text-amber-700',
        Icon: CalendarPlus
      }
    case NotificationType.BOOKING_CONFIRMED:
      return {
        bg: 'bg-emerald-100',
        fg: 'text-emerald-700',
        Icon: CalendarCheck2
      }
    case NotificationType.DISPUTE_OPENED:
    case NotificationType.DISPUTE_REFUNDED:
    case NotificationType.DISPUTE_RESOLVED:
    case NotificationType.ADMIN_DISPUTE_OPENED:
      return {
        bg: 'bg-amber-100',
        fg: 'text-amber-700',
        Icon: AlertCircle
      }
    default:
      return { bg: 'bg-neutral-100', fg: 'text-neutral-700', Icon: BellRing }
  }
}

export type NotificationCtaConfig =
  | {
      label: string
      kind: 'internal'
      to: string
      className?: string
    }
  | {
      label: string
      kind: 'external'
      href: string
      className?: string
    }
