import { useCallback, useState } from 'react'
import { Heart } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import PaginationWrapper from '@/components/core/Pagination'
import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import ListingCard from '@/components/listingCard/ListingCard'
import ListingCardSkeleton from '@/components/listingCard/ListingCardSkeleton'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import {
  DEFAULT_PAGE_SIZE,
  SORT_OPTION
} from '@/module/common/constants/common'
import useDebounce from '@/module/common/hooks/debounce'
import {
  LISTING_SORT_OPTIONS,
  LISTING_TYPE_FILTER_DROPDOWN_OPTIONS
} from '@/module/listing/constants/browseFilters'
import { LISTING_TYPE } from '@/module/listing/constants/enums'
import {
  useAllListings,
  useToggleFavoriteListing
} from '@/module/listing/hooks'

const { common, browsePage, favorites } = strings

export const FavoritesSection = () => {
  const { user } = useAuthStore()
  const { mutate: toggleFavorite } = useToggleFavoriteListing()
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterListingType, setFilterListingType] =
    useState<LISTING_TYPE | null>(null)
  const [sortOption, setSortOption] = useState<SORT_OPTION | 'ALL'>('ALL')

  const debouncedSearch = useDebounce(searchQuery, 500)

  const { data, isLoading } = useAllListings({
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    favoritesOnly: true,
    listingType: filterListingType ?? undefined,
    search: debouncedSearch || undefined,
    sort: sortOption === 'ALL' ? undefined : sortOption,
    userId: user?._id
  })

  const listings = data?.listings
  const pagination = data?.pagination

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }, [])

  return (
    <section className="space-y-6 pb-4">
      <header>
        <div className="flex flex-col">
          <Typography
            variant="title"
            className="text-lg font-semibold text-party-charcoal md:text-2xl"
          >
            {common.favorites}
          </Typography>
          <Typography className="mt-1 text-sm text-party-gray">
            {favorites.subtitle}
          </Typography>
        </div>

        <div className="mt-3 flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
          <SearchBar
            value={searchQuery}
            setSearchQuery={handleSearchChange}
            className="w-full"
          />

          <div className="flex w-full flex-col gap-3 sm:flex-row md:items-center">
            <div className="w-full md:w-1/2">
              <Dropdown
                name="favoriteListingTypeFilter"
                options={LISTING_TYPE_FILTER_DROPDOWN_OPTIONS}
                value={filterListingType ?? 'ALL'}
                onChange={(nextValue) => {
                  if (nextValue === 'ALL' || nextValue === null) {
                    setFilterListingType(null)
                  } else {
                    setFilterListingType(nextValue as LISTING_TYPE)
                  }
                  setCurrentPage(1)
                }}
              />
            </div>

            <div className="w-full md:w-1/2">
              <Dropdown
                name="favoriteSortOption"
                options={LISTING_SORT_OPTIONS}
                value={sortOption}
                onChange={(nextValue) => {
                  setSortOption(nextValue as SORT_OPTION | 'ALL')
                  setCurrentPage(1)
                }}
              />
            </div>
          </div>
        </div>
      </header>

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
        emptyIcon={<Heart className="size-12" />}
      >
        {(resolvedListings) => (
          <div className="grid gap-4 pb-2 md:grid-cols-2 lg:grid-cols-3">
            {resolvedListings.map((listingItem) => (
              <ListingCard
                key={listingItem._id}
                listing={listingItem}
                isAuthenticated
                showActions
                showMenu={false}
                onToggleFavorite={({ listingId }) =>
                  toggleFavorite({ listingId })
                }
              />
            ))}
          </div>
        )}
      </AsyncListState>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center">
          <PaginationWrapper
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      )}
    </section>
  )
}

export default FavoritesSection
