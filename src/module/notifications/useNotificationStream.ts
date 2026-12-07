import { useEffect, useRef } from 'react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useAuthStore } from '@/module/auth/store'
import { useQueryClient } from '@tanstack/react-query'

import {
  buildNotificationsStreamUrl,
  normalizeNotificationStreamEvent
} from './stream'
import type {
  NotificationResponse,
  PaginatedNotificationsResponse,
  UnreadCountResponse
} from './types'

type UseNotificationStreamOptions = {
  enabled?: boolean
  onNotification?: (
    n: NonNullable<ReturnType<typeof normalizeNotificationStreamEvent>>
  ) => void
}

function bumpUnreadCount(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  amount: number
) {
  queryClient.setQueryData<UnreadCountResponse>(
    [REACT_QUERY_KEYS.NOTIFICATIONS, 'unread-count'],
    (old) => {
      const prev = old?.data?.unreadCount ?? 0
      const unreadCount = Math.max(0, prev + amount)

      return {
        status: 200,
        message: '',
        data: {
          userId,
          unreadCount
        }
      }
    }
  )
}

function shouldPrepend(
  param: Record<string, unknown>,
  n: NotificationResponse
) {
  if ((param.page ?? 1) !== 1) return false

  if (param.isRead === true) return false
  if (param.isRead === false && n.isRead) return false

  return true
}

export function useNotificationStream(
  options: UseNotificationStreamOptions = {}
) {
  const { enabled = true, onNotification } = options
  const queryClient = useQueryClient()
  const userId = useAuthStore((s) => s.user?._id)

  const onNotificationRef = useRef(onNotification)
  useEffect(() => {
    onNotificationRef.current = onNotification
  }, [onNotification])

  useEffect(() => {
    if (!enabled || !userId) return

    let es: EventSource | null = null

    const isBrowserOffline = () =>
      typeof navigator !== 'undefined' && navigator?.onLine === false

    const connect = () => {
      // Don't connect if browser is offline
      if (isBrowserOffline()) {
        return
      }

      // Close existing connection
      es?.close()

      es = new EventSource(buildNotificationsStreamUrl(userId))

      es.onmessage = ({ data }) => {
        let parsed: unknown
        try {
          parsed = JSON.parse(data)
        } catch {
          return
        }

        const n = normalizeNotificationStreamEvent(parsed)
        if (!n) return

        if (!n.isRead) {
          bumpUnreadCount(queryClient, userId, 1)
        }

        const queries = queryClient
          .getQueryCache()
          .findAll({ queryKey: [REACT_QUERY_KEYS.NOTIFICATIONS] })

        for (const q of queries) {
          const [, param] = q.queryKey as [string, Record<string, unknown>]

          if (!param || typeof param !== 'object') continue
          if (q.queryKey[1] === 'unread-count') continue
          if (!shouldPrepend(param, n)) continue

          const limit =
            typeof param.limit === 'number' ? param.limit : undefined

          queryClient.setQueryData<PaginatedNotificationsResponse>(
            q.queryKey,
            (old) => {
              if (!old?.data) return old

              const current = old.data.notifications
              if (current.some((x) => x._id === n._id)) return old

              const notifications = [n, ...current]
              const sliced =
                limit && limit > 0
                  ? notifications.slice(0, limit)
                  : notifications

              const { pagination } = old.data
              if (!pagination) {
                return {
                  ...old,
                  data: { ...old.data, notifications: sliced }
                }
              }

              const totalItems = pagination.totalItems + 1
              const totalPages = Math.ceil(totalItems / pagination.itemsPerPage)

              return {
                ...old,
                data: {
                  ...old.data,
                  notifications: sliced,
                  pagination: {
                    ...pagination,
                    totalItems,
                    totalPages,
                    hasNextPage: totalPages > pagination.currentPage
                  }
                }
              }
            }
          )
        }

        onNotificationRef.current?.(n)
      }

      es.onerror = () => {
        // Close connection on error to prevent automatic retries
        es?.close()

        // Only reconnect when browser comes back online (handled by 'online' event)
      }
    }

    const handleOnline = () => {
      connect()
    }

    const handleOffline = () => {
      es?.close()
    }

    connect()
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      es?.close()
    }
  }, [enabled, userId, queryClient])
}
