import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { DataTable } from '@/components/core/DataTable'
import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import strings from '@/locales/en.json'
import { getInitialListingStatusFromSearch } from '@/module/admin/utils'
import { useAuthStore } from '@/module/auth/store'
import {
  DEFAULT_PAGE_SIZE,
  SORT_OPTION,
  STATUS_PARAM
} from '@/module/common/constants/common'
import useDebounce from '@/module/common/hooks/debounce'
import type { DropdownOption } from '@/module/common/types'
import {
  LISTING_SORT_OPTIONS,
  LISTING_STATUS_FILTER_OPTIONS,
  LISTING_TYPE_FILTER_DROPDOWN_OPTIONS
} from '@/module/listing/constants/browseFilters'
import { LISTING_STATUS, LISTING_TYPE } from '@/module/listing/constants/enums'
import { useAllListings } from '@/module/listing/hooks'
import { buildBrowseQueryFilters } from '@/module/listing/utils'

import { listingColumns } from './columns/listingColumns'

export const ListingManagementSection = () => {
  const { user } = useAuthStore()
  const [, setSearchParams] = useSearchParams()

  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [sortOption, setSortOption] = useState<SORT_OPTION | 'ALL'>('ALL')
  const [statusFilter, setStatusFilter] = useState<LISTING_STATUS | 'ALL'>(
    getInitialListingStatusFromSearch
  )
  // const [minRating, setMinRating] = useState<number | undefined>(undefined)

  const debouncedSearch = useDebounce(searchQuery, 500)

  // Build API filters for admin listing management
  const queryFilters = buildBrowseQueryFilters({
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    listingType:
      typeFilter !== 'ALL' ? (typeFilter as LISTING_TYPE) : undefined,
    search: debouncedSearch || undefined,
    sort: sortOption === 'ALL' ? undefined : sortOption,
    filters: {},
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    userId: user?._id
  })

  const { data, isLoading } = useAllListings(queryFilters)
  const listings = data?.listings || []
  const totalPages = data?.pagination?.totalPages || 1

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }, [])

  const handleTypeChange = (
    value: DropdownOption['value'] | Array<DropdownOption['value']>
  ) => {
    setTypeFilter(String(value))
    setCurrentPage(1)
  }

  const handleSortChange = (
    value: DropdownOption['value'] | Array<DropdownOption['value']>
  ) => {
    setSortOption(String(value) as SORT_OPTION)
    setCurrentPage(1)
  }

  const handleStatusChange = (
    value: DropdownOption['value'] | Array<DropdownOption['value']>
  ) => {
    const next = value as LISTING_STATUS | 'ALL'
    setStatusFilter(next)
    setCurrentPage(1)
    setSearchParams(
      (prev) => {
        const nextParams = new URLSearchParams(prev)
        if (next === 'ALL') nextParams.delete(STATUS_PARAM)
        else nextParams.set(STATUS_PARAM, next)
        return nextParams
      },
      { replace: true }
    )
  }

  // const handleMinRatingChange = (
  //   value: string | number | (string | number)[]
  // ) => {
  //   const rating = value ? Number(value) : undefined
  //   setMinRating(rating)
  //   setCurrentPage(1)
  // }

  return (
    <section className="space-y-6 pb-4">
      <header>
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <Typography
              variant="title"
              className="text-lg font-semibold text-party-charcoal md:text-2xl"
            >
              {strings.dashboard.listingManagement.title}
            </Typography>
            <Typography className="mt-1 text-sm text-party-gray">
              {strings.dashboard.listingManagement.subtitle}
            </Typography>
          </div>
        </div>

        <div className="mt-3 flex w-full flex-col gap-3">
          <SearchBar
            value={searchQuery}
            setSearchQuery={handleSearchChange}
            className="w-full"
            placeholder={strings.dashboard.listingManagement.searchPlaceholder}
          />

          <div className="flex w-full flex-col gap-3 sm:flex-row md:items-center">
            <div className="w-full md:w-1/2">
              <Dropdown
                name="listingTypeFilter"
                options={LISTING_TYPE_FILTER_DROPDOWN_OPTIONS}
                value={typeFilter}
                onChange={handleTypeChange}
              />
            </div>
            <div className="w-full md:w-1/2">
              <Dropdown
                name="sortOption"
                options={LISTING_SORT_OPTIONS}
                value={sortOption}
                onChange={handleSortChange}
              />
            </div>
            <div className="w-full md:w-1/2">
              <Dropdown
                name="statusFilter"
                options={LISTING_STATUS_FILTER_OPTIONS}
                value={statusFilter}
                onChange={handleStatusChange}
              />
            </div>
            {/* <div className="w-full md:w-1/3">
              <Dropdown
                name="minRating"
                options={BROWSE_FILTER_RATING_OPTIONS}
                value={minRating?.toString() || ''}
                onChange={handleMinRatingChange}
                placeholder={strings.dashboard.listingManagement.anyRating}
              />
            </div> */}
          </div>
        </div>
      </header>

      <DataTable
        columns={listingColumns}
        data={listings}
        loading={isLoading}
        page={currentPage}
        setPage={setCurrentPage}
        pageCount={totalPages}
      />
    </section>
  )
}

export default ListingManagementSection
