import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Info, ListIcon, PlusIcon } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import PaginationWrapper from '@/components/core/Pagination'
import SearchBar from '@/components/core/SearchBar'
import Tooltip from '@/components/core/Tooltip'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import ListingCard from '@/components/listingCard/ListingCard'
import ListingCardSkeleton from '@/components/listingCard/ListingCardSkeleton'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { getInitialListingStatusFromSearch } from '@/module/admin/utils'
import { useAuthStore } from '@/module/auth/store'
import {
  DEFAULT_PAGE_SIZE,
  SORT_OPTION,
  STATUS_PARAM
} from '@/module/common/constants/common'
import useDebounce from '@/module/common/hooks/debounce'
import CreateListingFormModal from '@/module/listing/components/CreateListingFormModal'
import CreateListingSelectionModal from '@/module/listing/components/CreateListingSelectionModal'
import {
  LISTING_SORT_OPTIONS,
  LISTING_STATUS_FILTER_OPTIONS,
  LISTING_TYPE_FILTER_DROPDOWN_OPTIONS
} from '@/module/listing/constants/browseFilters'
import { LISTING_STATUS, LISTING_TYPE } from '@/module/listing/constants/enums'
import { useVendorListings } from '@/module/listing/hooks'
import { useStripeOnboardingStatus } from '@/module/stripe/hooks'

const { listing } = strings

const ListingsSection = () => {
  const { user } = useAuthStore()
  const [, setSearchParams] = useSearchParams()

  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false)
  const [selectedType, setSelectedType] = useState<LISTING_TYPE | null>(null)
  const [editingListingId, setEditingListingId] = useState<string | null>(null)
  const [filterListingType, setFilterListingType] =
    useState<LISTING_TYPE | null>(null)
  const [statusFilter, setStatusFilter] = useState<LISTING_STATUS | 'ALL'>(
    getInitialListingStatusFromSearch
  )
  const [sortOption, setSortOption] = useState<SORT_OPTION | 'ALL'>('ALL')

  const debouncedSearch = useDebounce(searchQuery, 500)

  const { data: onboardingStatus, isLoading: isStripeStatusLoading } =
    useStripeOnboardingStatus({ enabled: !!user })

  const { data, isLoading } = useVendorListings({
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    listingType: filterListingType ?? undefined,
    search: debouncedSearch,
    sort: sortOption === 'ALL' ? undefined : sortOption,
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    userId: user?._id
  })

  const isStripeConnected = onboardingStatus?.onBoardingComplete === true
  const isCreateButtonDisabled = !isStripeConnected || isStripeStatusLoading

  const handleOpenCreateListing = () => {
    setEditingListingId(null)
    setIsSelectionModalOpen(true)
  }

  const handleSelectListingType = (type: LISTING_TYPE) => {
    setSelectedType(type)
    setIsSelectionModalOpen(false)
    setIsFormModalOpen(true)
  }

  const handleBackToTypeSelection = () => {
    setIsFormModalOpen(false)
    setIsSelectionModalOpen(true)
  }

  const handleEditListing = (listingId: string) => {
    setSelectedType(null)
    setEditingListingId(listingId)
    setIsFormModalOpen(true)
  }

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }, [])

  const handleStatusFilterChange = useCallback(
    (value: LISTING_STATUS | 'ALL') => {
      setStatusFilter(value)
      setCurrentPage(1)
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value === 'ALL') next.delete(STATUS_PARAM)
          else next.set(STATUS_PARAM, value)
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const editingListing = data?.listings?.find(
    (listing) => listing._id === editingListingId
  )

  return (
    <>
      <section className="space-y-6 pb-4">
        <header>
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <Typography
                variant="title"
                className="text-lg font-semibold text-party-charcoal md:text-2xl"
              >
                {listing.listingsSection.title}
              </Typography>
              <Typography className="mt-1 text-sm text-party-gray">
                {listing.listingsSection.subtitle}
              </Typography>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                icon={<PlusIcon className="size-4" />}
                className="whitespace-nowrap bg-party-charcoal text-white hover:bg-party-charcoal/90"
                onClick={handleOpenCreateListing}
                disabled={isCreateButtonDisabled}
              >
                {listing.listingsSection.createButton}
              </Button>
              {!isStripeConnected && (
                <Tooltip
                  content={listing.listingsSection.stripeTooltip}
                  minWidth="300px"
                >
                  <Info className="size-5 text-amber-600" />
                </Tooltip>
              )}
            </div>
          </div>
          <div className="mt-3 flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
            <SearchBar
              value={searchQuery}
              setSearchQuery={handleSearchChange}
              className="w-full"
            />

            <div className="flex w-full flex-col gap-3 sm:flex-row md:items-center">
              <div className="w-full md:w-1/3">
                <Dropdown
                  name="listingTypeFilter"
                  options={LISTING_TYPE_FILTER_DROPDOWN_OPTIONS}
                  value={filterListingType ?? 'ALL'}
                  onChange={(nextValue) => {
                    if (nextValue === 'ALL') {
                      setFilterListingType(null)
                    } else {
                      setFilterListingType(nextValue as LISTING_TYPE)
                    }
                    setCurrentPage(1)
                  }}
                />
              </div>
              <div className="w-full md:w-1/3">
                <Dropdown
                  name="statusFilter"
                  options={LISTING_STATUS_FILTER_OPTIONS}
                  value={statusFilter}
                  onChange={(nextValue) =>
                    handleStatusFilterChange(
                      nextValue as LISTING_STATUS | 'ALL'
                    )
                  }
                />
              </div>
              <div className="w-full md:w-1/3">
                <Dropdown
                  name="sortOption"
                  options={LISTING_SORT_OPTIONS}
                  value={sortOption}
                  onChange={(nextValue) => {
                    setSortOption(nextValue as SORT_OPTION)
                    setCurrentPage(1)
                  }}
                />
              </div>
            </div>
          </div>
        </header>

        <AsyncListState
          isLoading={isLoading}
          items={data?.listings}
          loader={
            <div className="grid gap-3 pb-2 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <ListingCardSkeleton key={index} />
              ))}
            </div>
          }
          emptyHeading={
            searchQuery
              ? listing.listingsSection.emptyHeadingSearch.replace(
                  '{{searchQuery}}',
                  searchQuery
                )
              : listing.listingsSection.emptyHeading
          }
          emptyDescription={
            searchQuery
              ? listing.listingsSection.emptyDescriptionSearch
              : listing.listingsSection.emptyDescription
          }
          emptyIcon={<ListIcon className="size-12" />}
        >
          {(resolvedListings) => (
            <div className="grid gap-3 pb-2 md:grid-cols-2 lg:grid-cols-3">
              {resolvedListings.map((listingItem) => (
                <ListingCard
                  key={listingItem._id}
                  listing={listingItem}
                  showActions={false}
                  showMenu
                  showStatus
                  onEditListing={() => handleEditListing(listingItem._id)}
                />
              ))}
            </div>
          )}
        </AsyncListState>
        {data?.pagination && data?.pagination.totalPages > 1 && (
          <div className="flex justify-center">
            <PaginationWrapper
              currentPage={data?.pagination.currentPage}
              totalPages={data?.pagination.totalPages}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        )}
      </section>
      <CreateListingSelectionModal
        isOpen={isSelectionModalOpen}
        onOpenChange={setIsSelectionModalOpen}
        onSelectType={handleSelectListingType}
      />
      <CreateListingFormModal
        isOpen={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        selectedType={selectedType}
        editingListing={editingListing}
        onBackToTypeSelection={handleBackToTypeSelection}
      />
    </>
  )
}

export default ListingsSection
