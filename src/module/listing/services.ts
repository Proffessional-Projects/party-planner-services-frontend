import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  CreateListingApiResponse,
  CreateListingDto,
  CreateListingResponse,
  DeleteListingApiResponse,
  HasCreatedListingApiResponse,
  HasCreatedListingResponse,
  ListingFilters,
  ToggleFavoriteApiResponse,
  ToggleListingStatusApiResponse,
  VendorListingListApiResponse,
  VendorListingListData
} from './types'

// Create Listing
export const createListing = async (
  payload: CreateListingDto
): Promise<CreateListingResponse> => {
  const response = await axiosInstance.post<CreateListingApiResponse>(
    ENDPOINTS.CREATE_LISTING,
    payload
  )

  return response.data.data
}

// Get All Listings (Public)
export const getAllListings = async (
  filters: ListingFilters
): Promise<VendorListingListData> => {
  const response = await axiosInstance.get<VendorListingListApiResponse>(
    ENDPOINTS.GET_ALL_LISTINGS,
    { params: filters }
  )

  return response.data.data
}

// Get Vendor Listings
export const getVendorListings = async (
  filters: ListingFilters
): Promise<VendorListingListData> => {
  const response = await axiosInstance.get<VendorListingListApiResponse>(
    ENDPOINTS.GET_VENDOR_LISTINGS,
    { params: filters }
  )

  return response.data.data
}

// Update Listing
export const updateListing = async (
  id: string,
  payload: CreateListingDto
): Promise<CreateListingResponse> => {
  const url = ENDPOINTS.LISTING_ID.replace(':id', id)

  const response = await axiosInstance.patch<CreateListingApiResponse>(
    url,
    payload
  )

  return response.data.data
}

// Delete Listing
export const deleteListing = async (id: string): Promise<void> => {
  const url = ENDPOINTS.LISTING_ID.replace(':id', id)

  await axiosInstance.delete<DeleteListingApiResponse>(url)
}

// Toggle Listing Status: Active or Inactive
export const toggleListingStatus = async (id: string): Promise<boolean> => {
  const url = ENDPOINTS.LISTING_TOGGLE_STATUS.replace(':id', id)

  const response =
    await axiosInstance.patch<ToggleListingStatusApiResponse>(url)

  return response.data.data.isActive
}

// Toggle Favorite Listing: Add or Remove
export const toggleFavoriteListing = async (id: string): Promise<boolean> => {
  const url = ENDPOINTS.LISTING_TOGGLE_FAVORITE.replace(':id', id)

  const response = await axiosInstance.patch<ToggleFavoriteApiResponse>(url)

  return response.data.data.isFavorite
}

export const getHasCreatedListing =
  async (): Promise<HasCreatedListingResponse> => {
    const response = await axiosInstance.get<HasCreatedListingApiResponse>(
      ENDPOINTS.HAS_CREATED_LISTING
    )

    return response.data.data
  }
