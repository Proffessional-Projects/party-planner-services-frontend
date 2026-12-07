import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  getAdminDashboard,
  getAllUsers,
  updateListingStatus,
  updateVendorStatus
} from './services'
import type {
  AdminDashboardAnalytics,
  UpdateListingStatusPayload,
  UpdateListingStatusResponse,
  UpdateVendorStatusPayload,
  UpdateVendorStatusResponse,
  UserFilters,
  UserListData
} from './types'

// Get All Users
export const useAllUsers = (filters: UserFilters) => {
  return useQuery<UserListData>({
    queryKey: [REACT_QUERY_KEYS.ADMIN_USERS, filters],
    queryFn: async () => {
      const data = await getAllUsers(filters)
      return data
    },
    enabled: true
  })
}

// Get Admin Dashboard Analytics
export const useAdminDashboard = (enabled = true) => {
  return useQuery<AdminDashboardAnalytics>({
    queryKey: [REACT_QUERY_KEYS.ADMIN_DASHBOARD],
    queryFn: getAdminDashboard,
    enabled
  })
}

// Update Listing Status
export const useUpdateListingStatus = () => {
  const queryClient = useQueryClient()

  return useMutation<
    UpdateListingStatusResponse,
    Error,
    { id: string; payload: UpdateListingStatusPayload }
  >({
    mutationFn: ({ id, payload }) => updateListingStatus(id, payload),
    onSuccess: () => {
      // Invalidate listings queries
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.ALL_LISTINGS]
      })
    }
  })
}

// Update Vendor Status
export const useUpdateVendorStatus = () => {
  const queryClient = useQueryClient()

  return useMutation<
    UpdateVendorStatusResponse,
    Error,
    { id: string; payload: UpdateVendorStatusPayload }
  >({
    mutationFn: ({ id, payload }) => updateVendorStatus(id, payload),
    onSuccess: () => {
      // Invalidate users queries
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.ADMIN_USERS]
      })
      // Invalidate current user query to refresh user data
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.USER]
      })
    }
  })
}
