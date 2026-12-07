import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { getServiceLocationOptions } from './constants/deliveryRules'
import { LISTING_TYPE } from './constants/enums'
import {
  getCategoryRateType,
  getRateTypeOptions,
  requiresRateTypeChoice
} from './constants/rateRules'
import {
  createListing,
  deleteListing,
  getAllListings,
  getHasCreatedListing,
  getVendorListings,
  toggleFavoriteListing,
  toggleListingStatus,
  updateListing
} from './services'
import type {
  CreateListingDto,
  CreateListingPayload,
  CreateListingResponse,
  HasCreatedListingResponse,
  ListingFilters,
  ToggleFavoriteResponse,
  VendorListingListData
} from './types'

// Create Listing
export const useCreateListing = () => {
  const queryClient = useQueryClient()

  return useMutation<CreateListingResponse, Error, CreateListingDto>({
    mutationFn: createListing,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VENDOR_LISTINGS]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.HAS_CREATED_LISTING]
      })
    }
  })
}

// Get All Listings (Public)
export const useAllListings = (filters: ListingFilters) => {
  return useQuery<VendorListingListData>({
    queryKey: [REACT_QUERY_KEYS.ALL_LISTINGS, filters],
    queryFn: async () => {
      const data = await getAllListings(filters)
      return data
    }
  })
}

// Get Listings
export const useVendorListings = (filters: ListingFilters) => {
  return useQuery<VendorListingListData>({
    queryKey: [REACT_QUERY_KEYS.VENDOR_LISTINGS, filters],
    queryFn: async () => {
      const data = await getVendorListings(filters)
      return data
    }
  })
}

// Update Listing
export const useUpdateListing = () => {
  const queryClient = useQueryClient()

  return useMutation<
    CreateListingResponse,
    Error,
    { id: string; payload: CreateListingDto }
  >({
    mutationFn: ({ id, payload }) => updateListing(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VENDOR_LISTINGS]
      })
    }
  })
}

// Delete Listing
export const useDeleteListing = () => {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deleteListing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VENDOR_LISTINGS]
      })
    }
  })
}

// Toggle Listing Status: Active or Inactive
export const useToggleListingStatus = () => {
  const queryClient = useQueryClient()

  return useMutation<boolean, Error, string>({
    mutationFn: (id: string) => toggleListingStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VENDOR_LISTINGS]
      })
    }
  })
}

// Toggle Favorite Listing (Customer)
export const useToggleFavoriteListing = () => {
  const queryClient = useQueryClient()

  return useMutation<ToggleFavoriteResponse, Error, { listingId: string }>({
    mutationFn: async ({ listingId }) => {
      const isFavorite = await toggleFavoriteListing(listingId)
      return { listingId, isFavorite }
    },
    onSuccess: () => {
      // Favorites affects listing cards across browse + favorites screens.
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.ALL_LISTINGS]
      })
    }
  })
}

// ==================== Form Logic Hooks ====================

/**
 * Hook for automatically setting category-related form values
 * Handles service location and rate type auto-setting based on category selection
 */
export const useCategoryAutoSet = (
  category: string[],
  listingType: LISTING_TYPE,
  rateType: string | undefined,
  setValue: ReturnType<typeof useForm<CreateListingPayload>>['setValue']
) => {
  useEffect(() => {
    if (category.length === 0) return

    const [selectedCategory] = category
    if (typeof selectedCategory !== 'string') return

    // Auto-set service location for categories that force a specific location option
    const locationConfig = getServiceLocationOptions(
      listingType,
      selectedCategory
    )
    if (locationConfig.autoSetValue) {
      setValue('deliveryOptions', locationConfig.autoSetValue, {
        shouldValidate: false
      })
    }

    // Auto-set first radio button as default when rate type field is shown
    if (!rateType) {
      const requiresRateChoice = requiresRateTypeChoice(
        selectedCategory,
        listingType
      )
      if (requiresRateChoice) {
        const rateConfig = getCategoryRateType(selectedCategory, listingType)
        const options = getRateTypeOptions(rateConfig)

        if (options.length > 0) {
          setValue('rateType', options[0].value, {
            shouldValidate: false
          })
        }
      }
    }
  }, [category, listingType, rateType, setValue])
}

export const useHasCreatedListing = () => {
  return useQuery<HasCreatedListingResponse>({
    queryKey: [REACT_QUERY_KEYS.HAS_CREATED_LISTING],
    queryFn: () => getHasCreatedListing()
  })
}
