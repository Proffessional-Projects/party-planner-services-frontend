import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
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
  BOOKING_STATUS_FILTER_OPTIONS
} from '@/module/bookings/constants'
import {
  useCreateBookingCheckout,
  useCustomerBookings,
  useUpdateBooking
} from '@/module/bookings/hooks'
import type { Booking } from '@/module/bookings/types'
import {
  buildUpdateBookingPayload,
  getInitialStatusFromSearch
} from '@/module/bookings/utils'
import {
  DEFAULT_PAGE_SIZE,
  MODAL_STATE,
  STATUS_PARAM
} from '@/module/common/constants/common'
import useDebounce from '@/module/common/hooks/debounce'
import { useCreateDispute } from '@/module/dispute/hooks'

const { dashboard, bookings } = strings

export const MyEventsSection = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOption, setSortOption] = useState<BOOKING_SORT | 'ALL'>('ALL')
  const [statusFilter, setStatusFilter] = useState<BOOKING_STATUS | 'all'>(
    getInitialStatusFromSearch
  )
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null)
  const [disputeBookingId, setDisputeBookingId] = useState<string | null>(null)
  const [checkoutBookingId, setCheckoutBookingId] = useState<string | null>(
    null
  )

  const debouncedSearch = useDebounce(searchQuery, 500)

  const { data, isLoading, pagination } = useCustomerBookings({
    page: currentPage,
    limit: DEFAULT_PAGE_SIZE,
    search: debouncedSearch,
    sort: sortOption === 'ALL' ? undefined : sortOption,
    status: statusFilter === 'all' ? undefined : statusFilter
  })

  const { mutateAsync: createCheckout, isPending: isCreatingCheckout } =
    useCreateBookingCheckout()

  const { mutate: updateBookingMutation, isPending: isCancellingBooking } =
    useUpdateBooking({
      onSuccess: () => {
        setCancelBookingId(null)
      }
    })

  const { mutate: createDisputeMutation, isPending: isCreatingDispute } =
    useCreateDispute({
      onSuccess: () => {
        setDisputeBookingId(null)
      }
    })

  const handleCheckout = async (booking: Booking) => {
    if (booking.status !== BOOKING_STATUS.CONFIRMED || booking.isPaid) return

    setCheckoutBookingId(booking._id)
    try {
      const checkout = await createCheckout({ bookingId: booking._id })
      if (checkout?.url) {
        window.location.href = checkout.url
      }
    } finally {
      setCheckoutBookingId(null)
    }
  }

  const handleCancelBooking = (bookingId: string) => {
    setCancelBookingId(bookingId)
  }

  const handleConfirmCancel = () => {
    if (!cancelBookingId) return
    const booking = data?.bookings.find((b) => b._id === cancelBookingId)
    if (!booking) return

    const payload = buildUpdateBookingPayload(booking, {
      status: BOOKING_STATUS.CANCELLED
    })
    updateBookingMutation({ bookingId: cancelBookingId, payload })
  }

  const handleOpenDispute = (bookingId: string) => {
    setDisputeBookingId(bookingId)
  }

  const handleConfirmDispute = (comments?: string) => {
    if (!disputeBookingId || !comments) {
      toast.error('Please provide a reason for the dispute')
      return
    }

    createDisputeMutation({
      bookingId: disputeBookingId,
      comments: comments.trim()
    })
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleSortOptionChange = (value: BOOKING_SORT | 'ALL') => {
    setSortOption(value)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (value: BOOKING_STATUS | 'all') => {
    setStatusFilter(value)
    setCurrentPage(1)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value === 'all') next.delete(STATUS_PARAM)
        else next.set(STATUS_PARAM, value)
        return next
      },
      { replace: true }
    )
  }

  // Handle payment success/failure from URL query parameters
  useEffect(() => {
    const paymentSuccess = searchParams.get('payment_success')
    if (paymentSuccess !== null) {
      if (paymentSuccess === 'true') {
        toast.success('Payment completed successfully!')
        // Set status filter to CONFIRMED after successful payment
        setStatusFilter(BOOKING_STATUS.CONFIRMED)
        setCurrentPage(1)
      } else if (paymentSuccess === 'false') {
        toast.error('Payment was cancelled or failed. Please try again.')
      }

      // Remove the query parameter from URL
      searchParams.delete('payment_success')
      setSearchParams(searchParams, { replace: true })
    }
  }, [searchParams, setSearchParams])

  return (
    <section className="space-y-6 pb-4">
      <header>
        <div>
          <Typography
            variant="title"
            className="text-lg font-semibold text-party-charcoal md:text-2xl"
          >
            {dashboard.myEvents}
          </Typography>
          <Typography className="mt-1 text-sm text-party-gray">
            {bookings.bookingsSection.emptyDescription}
          </Typography>
        </div>

        <div className="mt-3 flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
          <SearchBar
            value={searchQuery}
            setSearchQuery={handleSearchChange}
            className="w-full"
          />

          <div className="w-full md:w-1/3">
            <Dropdown
              name="sortOption"
              options={BOOKING_SORT_OPTIONS}
              value={sortOption}
              onChange={(value) =>
                handleSortOptionChange(value as BOOKING_SORT | 'ALL')
              }
            />
          </div>

          <div className="w-full md:w-1/3">
            <Dropdown
              name="statusFilter"
              options={BOOKING_STATUS_FILTER_OPTIONS}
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
            ? bookings.bookingsSection.emptyEventsHeadingSearch.replace(
                '{{searchQuery}}',
                searchQuery
              )
            : bookings.bookingsSection.emptyEventsHeading
        }
        emptyDescription={
          searchQuery
            ? bookings.bookingsSection.emptyEventsDescriptionSearch
            : bookings.bookingsSection.emptyEventsDescription
        }
        emptyIcon={<CalendarDays className="size-12" />}
      >
        {(resolvedBookings) => (
          <div className="grid gap-4 pb-2 lg:grid-cols-2">
            {resolvedBookings.map((bookingItem) => (
              <BookingRequestCard
                key={bookingItem._id}
                booking={bookingItem}
                enablePaymentFlowUI
                onCheckout={handleCheckout}
                isCheckoutPending={
                  isCreatingCheckout && checkoutBookingId === bookingItem._id
                }
                onCancelBooking={handleCancelBooking}
                onOpenDispute={handleOpenDispute}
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

      <ConfirmationModal
        isOpen={!!cancelBookingId}
        onClose={() => setCancelBookingId(null)}
        label={strings.bookings.modals.cancelBooking}
        description={strings.bookings.modals.cancelDescription}
        primaryBtnLabel={strings.bookings.modals.cancelBooking}
        primaryBtnAction={handleConfirmCancel}
        secondaryBtnLabel={strings.bookings.modals.back}
        secondaryBtnAction={() => setCancelBookingId(null)}
        state={MODAL_STATE.WARNING}
        loading={isCancellingBooking}
      />

      <ConfirmationModal
        isOpen={!!disputeBookingId}
        onClose={() => setDisputeBookingId(null)}
        label={strings.disputes.actions.openDispute}
        description={strings.disputes.messages.eligible}
        primaryBtnLabel={strings.disputes.actions.openDispute}
        primaryBtnAction={handleConfirmDispute}
        secondaryBtnLabel={strings.common.cancel}
        secondaryBtnAction={() => setDisputeBookingId(null)}
        state={MODAL_STATE.WARNING}
        loading={isCreatingDispute}
        reasonKey="comments"
        reasonLabel={strings.disputes.modal.commentsLabel}
        reasonPlaceholder={strings.disputes.modal.commentsPlaceholder}
      />
    </section>
  )
}

export default MyEventsSection
