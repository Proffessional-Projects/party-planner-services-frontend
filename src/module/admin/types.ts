import type { USER_ROLE } from '@/module/common/constants/common'

import type { Pagination } from '../common/types'
import type { LISTING_STATUS } from '../listing/constants/enums'
import type { PresignDownloadRequest } from '../media/types'

import type { USER_STATUS } from './constant'

// User Filters
export interface UserFilters {
  page?: number
  limit?: number
  filter?: USER_ROLE
  search?: string
  status?: USER_STATUS
  isAvailableVendor?: boolean
}

// User Data
export interface AdminUser {
  _id: string
  name: string
  email: string
  phone?: string
  role: USER_ROLE
  status: USER_STATUS
  avatar?: {
    folderName: string
    fileName: string
  }
  bio?: string
  pinLocation?: {
    latitude: number
    longitude: number
    address: string
  }
  businessName?: string
  vendorType?: string
  verificationId?: Array<PresignDownloadRequest>
  createdAt: string
  updatedAt?: string
  lastLogin?: string
  totalListings?: number
  totalBookings?: number
  favoritesCount?: number
  isAvailable?: boolean
}

// API Response Types
export interface GetAllUsersApiResponse {
  data: {
    users: AdminUser[]
    pagination: Pagination
  }
  status: number
  message: string
}

export interface UpdateUserApiResponse {
  data: AdminUser
  status: number
  message: string
}

// Service Response Types
export interface UserListData {
  users: AdminUser[]
  pagination: Pagination
}

// Update User Payload
export interface UpdateUserPayload {
  name?: string
  email?: string
  phone?: string
  status?: USER_STATUS
  bio?: string
}

// Admin Dashboard Analytics
export interface AdminDashboardAnalytics {
  totalUsers: number
  totalVendors: number
  totalCustomers: number
  activeListings: number
  activeBookings: number
  totalRevenue: number
  pendingApprovals: number
  pendingVendors: number
  pendingListings: number
}

export interface AdminDashboardApiResponse {
  data: AdminDashboardAnalytics
  status: number
  message: string
}

// Listing Status Update Types
export interface UpdateListingStatusPayload {
  status: LISTING_STATUS
  reason?: string
}

export interface UpdateListingStatusResponse {
  listing: {
    _id: string
    title: string
    status: string
    isActive: boolean
    updatedAt: string
  }
}

export interface UpdateListingStatusApiResponse {
  data: UpdateListingStatusResponse
  status: number
  message: string
}

export interface UpdateVendorStatusPayload {
  status: USER_STATUS
  reason?: string
}

export interface UpdateVendorStatusResponse {
  vendor: {
    _id: string
    name: string
    email: string
    role: string
    status: string
    businessName?: string
    updatedAt: string
  }
}

export interface UpdateVendorStatusApiResponse {
  data: UpdateVendorStatusResponse
  status: number
  message: string
}
