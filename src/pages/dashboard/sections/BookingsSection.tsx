import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ListIcon } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import PaginationWrapper from '@/components/core/Pagination'
import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import strings from '@/locales/en.json'
import BookingRequestCard from '@/module/bookings/components/BookingRequestCard'
import {
  BOOKING_SORT,
  BOOKING_SORT_OPTIONS,
  BOOKING_STATUS,
  BOOKING_STATUS_FILTER_OPTIONS_WITHOUT_NEW_REQUESTS
} from '@/module/bookings/constants'
import { useVendorBookings } from '@/module/bookings/hooks'
import { getInitialStatusFromSearch } from '@/module/bookings/utils'
import {
  DEFAULT_PAGE_SIZE,
  STATUS_PARAM
} from '@/module/common/constants/common'
import useDebounce from '@/module/common/hooks/debounce'

const { bookings, dashboard } = strings

export const BookingsSection = () => {
  const [, setSearchParams] = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOption, setSortOption] = useState<BOOKING_SORT | 'ALL'>('ALL')
  const [statusFilter, setStatusFilter] = useState<BOOKING_STATUS | 'all'>(
    getInitialStatusFromSearch
  )

  const debouncedSearch = useDebounce(searchQuery, 500)

  // Build query params - ensure status is explicitly passed when not 'all'
  // Only exclude new requests when not filtering by a specific status
  const queryParams = {
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    search: debouncedSearch || undefined,
    sort: sortOption === 'ALL' ? undefined : sortOption,
    status: statusFilter === 'all' ? undefined : statusFilter,
    excludeNewRequests: statusFilter === 'all' ? true : undefined
  }

  const { data, isLoading, pagination } = useVendorBookings(queryParams)

  const bookingsList = data?.bookings ?? []

  const handleStatusFilterChange = (nextValue: BOOKING_STATUS | 'all') => {
    setStatusFilter(nextValue)
    setCurrentPage(1)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (nextValue === 'all') next.delete(STATUS_PARAM)
        else next.set(STATUS_PARAM, nextValue)
        return next
      },
      { replace: true }
    )
  }

  return (
    <section className="space-y-6 pb-4">
      <header>
        <div>
          <Typography
            variant="title"
            className="text-lg font-semibold text-party-charcoal md:text-2xl"
          >
            {dashboard.bookings}
          </Typography>
          <Typography className="mt-1 text-sm text-party-gray">
            {bookings.bookingsSection.emptyDescription}
          </Typography>
        </div>

        <div className="mt-3 flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
          <SearchBar
            value={searchQuery}
            setSearchQuery={(value) => {
              setSearchQuery(value)
              setCurrentPage(1)
            }}
            className="w-full"
          />

          <div className="w-full md:w-1/3">
            <Dropdown
              name="sortOption"
              options={BOOKING_SORT_OPTIONS}
              value={sortOption}
              onChange={(nextValue) => {
                setSortOption(nextValue as BOOKING_SORT | 'ALL')
                setCurrentPage(1)
              }}
            />
          </div>

          <div className="w-full md:w-1/3">
            <Dropdown
              name="statusFilter"
              options={BOOKING_STATUS_FILTER_OPTIONS_WITHOUT_NEW_REQUESTS}
              value={statusFilter}
              onChange={(value) =>
                handleStatusFilterChange(value as BOOKING_STATUS | 'all')
              }
            />
          </div>
        </div>
      </header>

      <AsyncListState
        isLoading={isLoading}
        items={bookingsList}
        loader={
          <div className="space-y-3 pb-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-40 animate-pulse rounded-2xl bg-muted"
              />
            ))}
          </div>
        }
        emptyHeading={
          searchQuery
            ? bookings.bookingsSection.emptyHeadingSearch.replace(
                '{{searchQuery}}',
                searchQuery
              )
            : bookings.bookingsSection.emptyHeading
        }
        emptyDescription={
          searchQuery
            ? bookings.bookingsSection.emptyDescriptionSearch
            : bookings.bookingsSection.emptyDescription
        }
        emptyIcon={<ListIcon className="size-12" />}
      >
        {(resolvedBookings) => (
          <div className="grid gap-4 pb-2 lg:grid-cols-2">
            {resolvedBookings.map((bookingItem) => (
              <BookingRequestCard
                key={bookingItem._id}
                booking={bookingItem}
                enablePaymentFlowUI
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

export default BookingsSection
