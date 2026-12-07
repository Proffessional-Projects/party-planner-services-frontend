import { useState } from 'react'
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
  BOOKING_STATUS
} from '@/module/bookings/constants'
import { useVendorBookings } from '@/module/bookings/hooks'
import { DEFAULT_PAGE_SIZE } from '@/module/common/constants/common'
import useDebounce from '@/module/common/hooks/debounce'

const { bookings } = strings

const NewRequestsSection = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')

  const [sortOption, setSortOption] = useState<BOOKING_SORT | 'ALL'>('ALL')

  const debouncedSearch = useDebounce(searchQuery, 500)

  const { data, isLoading, pagination } = useVendorBookings({
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    search: debouncedSearch,
    sort: sortOption === 'ALL' ? undefined : sortOption,
    status: BOOKING_STATUS.NEW_REQUESTS
  })

  return (
    <section className="space-y-6 pb-4">
      <header>
        <div>
          <Typography
            variant="title"
            className="text-lg font-semibold text-party-charcoal md:text-2xl"
          >
            {bookings.status.new_requests}
          </Typography>
          <Typography className="mt-1 text-sm text-party-gray">
            {/* {bookings.newRequestsSection.description
              .replace(
                '{{activeBookings}}',
                String(data?.counts.activeBookings || 0)
              )
              .replace(
                '{{totalBookings}}',
                String(data?.counts.totalBookings || 0)
              )
              .replace(
                '{{urgentBookings}}',
                String(data?.counts.urgentBookings || 0)
              )} */}
            {bookings.newRequestsSection.description2}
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
                setSortOption(nextValue as BOOKING_SORT)
                setCurrentPage(1)
              }}
            />
          </div>
        </div>
      </header>

      <AsyncListState
        isLoading={isLoading}
        items={data?.bookings}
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
            ? bookings.newRequestsSection.emptyHeadingSearch.replace(
                '{{searchQuery}}',
                searchQuery
              )
            : bookings.newRequestsSection.emptyHeading
        }
        emptyDescription={
          searchQuery
            ? bookings.newRequestsSection.emptyDescriptionSearch
            : bookings.newRequestsSection.emptyDescription
        }
        emptyIcon={<ListIcon className="size-12" />}
      >
        {(resolvedBookings) => (
          <div className="grid gap-4 pb-2 lg:grid-cols-2">
            {resolvedBookings.map((bookingItem) => (
              <BookingRequestCard key={bookingItem._id} booking={bookingItem} />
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

export default NewRequestsSection
