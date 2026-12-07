import api from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  PaginatedNotificationsResponse,
  UnreadCountResponse
} from './types'

export const getNotificationsList = async (param?: {
  page?: number
  limit?: number
  isRead?: boolean
}): Promise<PaginatedNotificationsResponse> => {
  const queryParams = new URLSearchParams()

  if (param?.page) queryParams.set('page', String(param.page))
  if (param?.limit) queryParams.set('limit', String(param.limit))
  if (typeof param?.isRead === 'boolean')
    queryParams.set('isRead', String(param.isRead))

  const query = queryParams.toString()
  const url = `${ENDPOINTS.NOTIFICATIONS}${query ? `?${query}` : ''}`
  const { data } = await api.get<PaginatedNotificationsResponse>(url)
  return data
}

export const markAllNotificationsAsRead = async (): Promise<void> => {
  await api.patch(ENDPOINTS.MARK_ALL_NOTIFICATIONS_AS_READ)
}

export const markNotificationAsRead = async (id: string): Promise<void> => {
  await api.patch(ENDPOINTS.MARK_NOTIFICATION_AS_READ.replace(':id', id))
}

export const getUnreadNotificationsCount =
  async (): Promise<UnreadCountResponse> => {
    const { data } = await api.get<UnreadCountResponse>(
      ENDPOINTS.UNREAD_NOTIFICATIONS_COUNT
    )
    return data
  }
