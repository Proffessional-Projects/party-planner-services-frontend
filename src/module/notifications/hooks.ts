import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import {
  getNotificationsList,
  getUnreadNotificationsCount,
  markAllNotificationsAsRead,
  markNotificationAsRead
} from '@/module/notifications/services'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useAuthStore } from '../auth/store'

export const useNotificationsList = (param?: {
  page?: number
  limit?: number
  isRead?: boolean
}) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.NOTIFICATIONS, param ?? {}],
    queryFn: () => getNotificationsList(param),
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000 // Refetch every minute
  })
}

export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.NOTIFICATIONS]
      })
    }
  })
}

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.NOTIFICATIONS]
      })
    }
  })
}

export const useUnreadNotificationsCount = () => {
  const { user } = useAuthStore()
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.NOTIFICATIONS, 'unread-count'],
    queryFn: getUnreadNotificationsCount,
    enabled: !!user
  })
}
