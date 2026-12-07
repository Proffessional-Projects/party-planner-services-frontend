import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  AdminDashboardAnalytics,
  AdminDashboardApiResponse,
  GetAllUsersApiResponse,
  UpdateListingStatusApiResponse,
  UpdateListingStatusPayload,
  UpdateListingStatusResponse,
  UpdateVendorStatusApiResponse,
  UpdateVendorStatusPayload,
  UpdateVendorStatusResponse,
  UserFilters,
  UserListData
} from './types'

// Get All Users
export const getAllUsers = async (
  filters: UserFilters
): Promise<UserListData> => {
  const response = await axiosInstance.get<GetAllUsersApiResponse>(
    ENDPOINTS.ADMIN_USERS,
    { params: filters }
  )

  return response.data.data
}

// Get Admin Dashboard Analytics
export const getAdminDashboard = async (): Promise<AdminDashboardAnalytics> => {
  const response = await axiosInstance.get<AdminDashboardApiResponse>(
    ENDPOINTS.ADMIN_DASHBOARD
  )

  return response.data.data
}

// Update Listing Status
export const updateListingStatus = async (
  id: string,
  payload: UpdateListingStatusPayload
): Promise<UpdateListingStatusResponse> => {
  const url = ENDPOINTS.ADMIN_UPDATE_LISTING_STATUS.replace(':id', id)

  const response = await axiosInstance.patch<UpdateListingStatusApiResponse>(
    url,
    payload
  )

  return response.data.data
}

// Update Vendor Status
export const updateVendorStatus = async (
  id: string,
  payload: UpdateVendorStatusPayload
): Promise<UpdateVendorStatusResponse> => {
  const url = ENDPOINTS.ADMIN_UPDATE_VENDOR_STATUS.replace(':id', id)

  const response = await axiosInstance.patch<UpdateVendorStatusApiResponse>(
    url,
    payload
  )

  return response.data.data
}
