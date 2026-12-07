import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useSearchParams } from 'react-router-dom'
import { ListIcon } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import PaginationWrapper from '@/components/core/Pagination'
import ListingCard from '@/components/listingCard/ListingCard'
import ListingCardSkeleton from '@/components/listingCard/ListingCardSkeleton'
import strings from '@/locales/en.json'
import { AuthModal } from '@/module/auth/components/AuthModal'
import { useAuthStore } from '@/module/auth/store'
import {
  DEFAULT_PAGE_SIZE,
  SORT_OPTION,
  USER_ROLE
} from '@/module/common/constants/common'
import {
  HERO_LISTING_TYPE_KEY,
  HERO_LOCATION_KEY,
  HERO_QUERY_KEY
} from '@/module/common/constants/landingPage'
import useDebounce from '@/module/common/hooks/debounce'
import type { DropdownOption } from '@/module/common/types'
import {
  getCurrentCoordinates,
  getGeolocationErrorAction,
  reverseGeocode
} from '@/module/common/utils/googleMapUtils'
import { BROWSE_GEOLOCATION_OPTIONS } from '@/module/listing/constants/browseFilters'
import { LISTING_TYPE } from '@/module/listing/constants/enums'
import {
  useAllListings,
  useToggleFavoriteListing
} from '@/module/listing/hooks'
import type { ListingFilters } from '@/module/listing/types'
import {
  buildBrowseQueryFilters,
  countActiveBrowseAppliedFilters
} from '@/module/listing/utils'

import BrowseFilters from './components/BrowseFilters'
import BrowseHeader from './components/BrowseHeader'

const { browsePage } = strings

const BrowsePage = () => {
  const [searchParams] = useSearchParams()
  const { user } = useAuthStore()
  const { mutate: toggleFavorite } = useToggleFavoriteListing()
  const [isAuthOpen, setIsAuthOpen] = useState(false)

  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [filterListingType, setFilterListingType] =
    useState<LISTING_TYPE | null>(null)
  const [sortOption, setSortOption] = useState<SORT_OPTION | 'ALL'>('ALL')
  const [filters, setFilters] = useState<Partial<ListingFilters>>({})
  const [isRequestingLocation, setIsRequestingLocation] = useState(false)

  // Apply hero search params to browse filters when landing from hero submit (or direct link)
  useEffect(() => {
    const q = searchParams.get(HERO_QUERY_KEY)
    const location = searchParams.get(HERO_LOCATION_KEY)
    const listingTypeParam = searchParams.get(HERO_LISTING_TYPE_KEY)
    if (q !== null) setSearchQuery(q)
    if (location !== null)
      setFilters((prev) => ({ ...prev, address: location || undefined }))
    if (listingTypeParam !== null) {
      const valid = Object.values(LISTING_TYPE).includes(
        listingTypeParam as LISTING_TYPE
      )
      setFilterListingType(valid ? (listingTypeParam as LISTING_TYPE) : null)
    }
    if (listingTypeParam !== null || location !== null || q !== null)
      setCurrentPage(1)
  }, [searchParams])

  const debouncedSearch = useDebounce(searchQuery, 500)

  const queryFilters = buildBrowseQueryFilters({
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    listingType: filterListingType ?? undefined,
    search: debouncedSearch || undefined,
    sort: sortOption === 'ALL' ? undefined : sortOption,
    filters,
    userId: user?.role === USER_ROLE.CUSTOMER ? user?._id : undefined
  })

  const { data, isLoading } = useAllListings(queryFilters)

  const listings = data?.listings
  const pagination = data?.pagination

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }, [])

  const handleFilterChange = useCallback(
    (newFilters: Partial<ListingFilters>) => {
      setFilters((prev) => ({ ...prev, ...newFilters }))
      setCurrentPage(1)
    },
    []
  )

  const getCurrentLocation = useCallback(async (): Promise<{
    latitude: number
    longitude: number
    address?: string
  } | null> => {
    setIsRequestingLocation(true)
    const result = await getCurrentCoordinates(BROWSE_GEOLOCATION_OPTIONS)

    if (result.success && result.coordinates) {
      const { latitude, longitude } = result.coordinates

      // Reverse geocode coordinates to get address
      const address = await reverseGeocode(latitude, longitude)

      setIsRequestingLocation(false)
      // Return location data without calling handleFilterChange
      // BrowseFilters will update local state, and API will be called only on "Apply Filters"
      return {
        latitude,
        longitude,
        address: address || undefined
      }
    } else if (result.error) {
      const { error } = result
      const errorAction = getGeolocationErrorAction(
        error.type,
        error.userMessage
      )

      toast.error(errorAction.toastMessage)
      setIsRequestingLocation(false)
      return null
    }
    setIsRequestingLocation(false)
    return null
  }, [])

  const handleListingTypeChange = useCallback((value: LISTING_TYPE | null) => {
    setFilterListingType(value ?? null)
    setCurrentPage(1)
  }, [])

  const handleSortChange = useCallback(
    (value: DropdownOption['value'] | Array<DropdownOption['value']>) => {
      setSortOption(value as SORT_OPTION)
      setCurrentPage(1)
    },
    []
  )

  const activeFiltersCount = countActiveBrowseAppliedFilters(filters)

  return (
    <div className="space-y-6 pb-4">
      <BrowseHeader
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        filterListingType={filterListingType}
        onListingTypeChange={handleListingTypeChange}
        sortOption={sortOption}
        onSortChange={handleSortChange}
        isFiltersOpen={isFiltersOpen}
        onToggleFilters={() => setIsFiltersOpen(!isFiltersOpen)}
        activeFiltersCount={activeFiltersCount}
        isLoading={isLoading}
        resultsCount={listings?.length}
        totalItems={pagination?.totalItems}
      />

      {/* Filters Panel */}
      {isFiltersOpen && (
        <BrowseFilters
          filters={filters}
          onFiltersChange={handleFilterChange}
          onRequestCurrentLocation={getCurrentLocation}
          isRequestingCurrentLocation={isRequestingLocation}
        />
      )}

      {/* Listings Grid */}
      <AsyncListState
        isLoading={isLoading}
        items={listings}
        loader={
          <div className="grid gap-4 pb-2 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <ListingCardSkeleton key={index} />
            ))}
          </div>
        }
        emptyHeading={browsePage.empty.heading}
        emptyDescription={browsePage.empty.description}
        emptyIcon={<ListIcon className="size-12" />}
      >
        {(resolvedListings) => (
          <div className="grid gap-4 pb-2 md:grid-cols-2 lg:grid-cols-3">
            {resolvedListings.map((listingItem) => (
              <ListingCard
                key={listingItem._id}
                listing={listingItem}
                isAuthenticated={!!user}
                showActions={true}
                showMenu={false}
                onToggleFavorite={
                  user
                    ? ({ listingId }) => toggleFavorite({ listingId })
                    : undefined
                }
                onOpenAuth={() => setIsAuthOpen(true)}
              />
            ))}
          </div>
        )}
      </AsyncListState>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center">
          <PaginationWrapper
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}

      <AuthModal open={isAuthOpen} onOpenChange={setIsAuthOpen} />
    </div>
  )
}

export default BrowsePage
