import { ENDPOINTS } from '@/api/endpoints'

import type { NotificationResponse } from './types'

export type NotificationStreamRawEvent = unknown

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function looksLikeNotificationResponse(v: unknown): v is NotificationResponse {
  if (!isRecord(v)) return false
  return (
    typeof v._id === 'string' &&
    typeof v.userId === 'string' &&
    typeof v.message === 'string' &&
    typeof v.isRead === 'boolean' &&
    typeof v.type === 'string' &&
    typeof v.createdAt === 'string' &&
    typeof v.updatedAt === 'string'
  )
}

/**
 * The backend may emit either:
 * - the NotificationResponse directly, or
 * - a wrapper like { data: NotificationResponse }
 */
export function normalizeNotificationStreamEvent(
  raw: NotificationStreamRawEvent
): NotificationResponse | null {
  if (looksLikeNotificationResponse(raw)) return raw

  if (isRecord(raw) && looksLikeNotificationResponse(raw.data)) {
    return raw.data
  }

  return null
}

export function buildNotificationsStreamUrl(userId: string) {
  const base = import.meta.env.VITE_BACKEND_URL
  if (!base) {
    throw new Error('VITE_BACKEND_URL is not configured')
  }

  const path = ENDPOINTS.NOTIFICATION_ID.replace(':id', userId)
  return new URL(path, base).toString()
}
