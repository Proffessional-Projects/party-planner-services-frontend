import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, X } from 'lucide-react'

import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import Status from '@/components/core/Status'
import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import {
  BOOKING_REQUEST_CARD_ACTION_BUTTONS,
  BOOKING_REQUEST_CARD_DETAIL_ITEMS,
  BOOKING_STATUS
} from '@/module/bookings/constants'
import { useUpdateBooking } from '@/module/bookings/hooks'
import type { Booking } from '@/module/bookings/types'
import {
  buildUpdateBookingPayload,
  getBookingProgressPercentage,
  getNextStatusActionForBooking,
  getNextStatusForDecline
} from '@/module/bookings/utils'
import {
  MODAL_STATE,
  StatusBadgeVariant,
  USER_ROLE
} from '@/module/common/constants/common'
import { DisputeButton } from '@/module/dispute/components/DisputeButton'
import { useDisputeByBookingId } from '@/module/dispute/hooks'
import { isWithinDisputeWindow } from '@/module/dispute/utils'
import { getChatRooms } from '@/module/messages/services'
import { PAYMENT_STATUS } from '@/module/notifications/constants'
import { ROUTES } from '@/routes'

const { bookings, disputes } = strings

interface BookingRequestCardProps {
  booking: Booking
  className?: string
  onAccept?: (bookingId: string) => void
  onDecline?: (bookingId: string) => void
  onMessageCustomer?: (bookingId: string) => void
  enablePaymentFlowUI?: boolean
  onCheckout?: (booking: Booking) => void
  isCheckoutPending?: boolean
  onOpenDispute?: (bookingId: string) => void
  onCancelBooking?: (bookingId: string) => void
}

const BookingRequestCard = ({
  booking,
  className,
  onAccept,
  onDecline,
  onMessageCustomer,
  enablePaymentFlowUI = false,
  onCheckout,
  isCheckoutPending = false,
  onOpenDispute,
  onCancelBooking
}: BookingRequestCardProps) => {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [isOpeningChat, setIsOpeningChat] = useState(false)
  const [isAcceptModalOpen, setAcceptModalOpen] = useState(false)
  const [isDeclineModalOpen, setDeclineModalOpen] = useState(false)
  const [showDisputeDetails, setShowDisputeDetails] = useState(false)

  const progressPercentage = getBookingProgressPercentage(booking.status)

  const isNewRequest =
    !booking.status || booking.status === BOOKING_STATUS.NEW_REQUESTS

  // Cancel button: Only visible to customer, only before vendor confirms
  const canCancelBooking =
    user?.role === USER_ROLE.CUSTOMER &&
    (isNewRequest || booking.status === BOOKING_STATUS.NEW_REQUESTS)

  // Dispute button: Only visible to customer, only after DELIVERED, within 2 days
  const canOpenDispute =
    user?.role === USER_ROLE.CUSTOMER &&
    booking.status === BOOKING_STATUS.DELIVERED &&
    isWithinDisputeWindow(booking.updatedAt)

  const nextAction = getNextStatusActionForBooking(booking, enablePaymentFlowUI)

  const nextAcceptStatus = nextAction?.nextStatus

  const nextDeclineStatus = getNextStatusForDecline(
    booking,
    enablePaymentFlowUI
  )

  const nextActionLabel = nextAction
    ? bookings.actions[nextAction.labelKey as keyof typeof bookings.actions]
    : null

  const confirmModalPrimaryLabel = nextAction
    ? bookings.actions[nextAction.labelKey as keyof typeof bookings.actions]
    : bookings.actions.confirm

  const confirmModalContent = (() => {
    if (nextAction) {
      return {
        label: nextActionLabel || bookings.modals.acceptLabel,
        description: bookings.modals.acceptDescription
      }
    }
    return {
      label: bookings.modals.acceptLabel,
      description: bookings.modals.acceptDescription
    }
  })()

  const { mutate: updateBookingMutation, isPending } = useUpdateBooking({
    onSuccess: () => {
      if (!booking.status || booking.status === BOOKING_STATUS.NEW_REQUESTS) {
        onAccept?.(booking._id)
      } else if (getNextStatusForDecline(booking, enablePaymentFlowUI)) {
        onDecline?.(booking._id)
      }
      setAcceptModalOpen(false)
      setDeclineModalOpen(false)
    }
  })

  const handleAcceptClick = () => setAcceptModalOpen(true)
  const handleDeclineClick = () => setDeclineModalOpen(true)

  const updateStatus = (nextStatus: BOOKING_STATUS | null | undefined) => {
    if (!nextStatus) return
    const payload = buildUpdateBookingPayload(booking, { status: nextStatus })
    updateBookingMutation({ bookingId: booking._id, payload })
  }

  const handleConfirmAccept = () => updateStatus(nextAcceptStatus)
  const handleConfirmDecline = () => updateStatus(nextDeclineStatus)

  const statusNode = (() => {
    if (
      enablePaymentFlowUI &&
      user?.role === USER_ROLE.CUSTOMER &&
      isNewRequest
    ) {
      return (
        <Status
          label={bookings.status.new_requests}
          variant={StatusBadgeVariant.Amber}
        />
      )
    }

    return <Status status={booking.status} />
  })()

  const { data: disputeForBooking, isLoading: isDisputeLoading } =
    useDisputeByBookingId(
      booking.status === BOOKING_STATUS.IN_DISPUTE ? booking._id : undefined
    )

  const handleMessageCustomerClick = async () => {
    if (!user?._id) return

    const currentUserId = user._id
    const otherUserId =
      user.role === USER_ROLE.VENDOR
        ? booking.customerId._id
        : booking.vendorId._id

    if (currentUserId === otherUserId) return

    setIsOpeningChat(true)
    const listingId =
      typeof booking.listingId === 'string'
        ? booking.listingId
        : booking.listingId?._id

    if (!listingId) {
      setIsOpeningChat(false)
      return
    }

    const response = await getChatRooms({
      userId: currentUserId,
      otherUserId,
      listingId
    })

    const room = response.data
    const roomId = room._id || room.id
    if (roomId) {
      navigate(ROUTES.MESSAGES, { state: { roomId } })
      onMessageCustomer?.(booking._id)
    }

    setIsOpeningChat(false)
  }

  return (
    <>
      <article
        className={cn(
          'group flex flex-col gap-4 rounded-xl border border-gray-200 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md',
          className
        )}
      >
        <div className="flex flex-col space-y-1">
          <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <Typography className="order-2 font-semibold text-party-charcoal sm:order-1">
              {booking.listingId.title}
            </Typography>

            <div className="order-1 flex self-end sm:order-2">{statusNode}</div>
          </header>
          <div className="flex flex-wrap items-center gap-2 text-xs text-party-gray">
            <Typography
              variant="verySmall"
              className="inline-flex items-center gap-1"
            >
              <MapPin className="size-3" />
              <span className="line-clamp-1">
                {booking.listingLocation.address || 'No Location Added'}
              </span>
            </Typography>
            <span className="hidden text-gray-300 md:inline-block">|</span>
            <span className="rounded-full bg-muted px-3 py-0.5 text-xs text-party-gray">
              {bookings.newRequestsSection.card.service}
            </span>
          </div>
        </div>
        <Typography
          variant="verySmall"
          className="line-clamp-2 text-party-gray"
        >
          {booking.listingDescription}
        </Typography>
        {booking.specialRequests && (
          <Typography
            variant="verySmall"
            className="font-semibold text-party-gray"
          >
            {bookings.bookingsSection.specialRequests}:{' '}
            <span className="font-normal">{booking.specialRequests}</span>
          </Typography>
        )}
        <section className="space-y-3 text-xs text-party-gray">
          <div className="grid w-full gap-2 md:grid-cols-2">
            {BOOKING_REQUEST_CARD_DETAIL_ITEMS(booking, user?.role)
              .filter(
                ({ value }) =>
                  value &&
                  value.trim() !== '' &&
                  value !== '-' &&
                  value !== 'undefined' &&
                  value !== 'null'
              )
              .map(({ label, value, valueClass }) => (
                <Typography
                  key={label}
                  variant="verySmall"
                  className="font-semibold"
                >
                  {label}:{' '}
                  <span className={cn('font-normal', valueClass)}>{value}</span>
                </Typography>
              ))}
          </div>
        </section>

        {booking.status === BOOKING_STATUS.IN_DISPUTE ||
        booking.status === BOOKING_STATUS.DISPUTE_RESOLVED ||
        booking.status === BOOKING_STATUS.REFUNDED ? (
          <div className="space-y-2 rounded-md bg-muted px-3 py-2">
            <Button
              size="sm"
              variant="link"
              className="h-fit px-0 !text-sm"
              onClick={() => setShowDisputeDetails((prev) => !prev)}
              isLoading={isDisputeLoading}
            >
              {showDisputeDetails
                ? disputes.actions.hideDispute
                : disputes.actions.viewDispute}
            </Button>
            {showDisputeDetails && disputeForBooking ? (
              <div className="space-y-1 text-xs text-party-charcoal">
                {user?.role !== USER_ROLE.VENDOR &&
                disputeForBooking.comments ? (
                  <Typography variant="verySmall">
                    <span className="font-semibold">
                      {disputes.labels.comments}:
                    </span>{' '}
                    {disputeForBooking.comments}
                  </Typography>
                ) : null}

                <Typography variant="verySmall">
                  <span className="font-semibold">
                    {disputes.labels.adminNotes}:
                  </span>{' '}
                  {disputeForBooking.adminNotes || 'No notes from admin'}
                </Typography>
              </div>
            ) : null}
          </div>
        ) : null}

        <footer className="mt-auto flex flex-col gap-3">
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Typography
                variant="extraSmall"
                className="font-medium tracking-wide text-party-gray"
              >
                {bookings.newRequestsSection.card.progress}
              </Typography>
              <Typography
                variant="extraSmall"
                className="font-semibold text-party-charcoal"
              >
                {progressPercentage}%
              </Typography>
            </div>

            <Progress value={progressPercentage} />
          </section>
          <div className="flex flex-row items-end justify-end gap-3">
            {user?.role === USER_ROLE.CUSTOMER &&
            enablePaymentFlowUI &&
            booking.status === BOOKING_STATUS.CONFIRMED &&
            (!booking.isPaid ||
              booking.paymentStatus === PAYMENT_STATUS.PENDING ||
              !booking.paymentStatus) &&
            onCheckout ? (
              <Button
                size="sm"
                onClick={() => onCheckout(booking)}
                isLoading={isCheckoutPending}
                disabled={isCheckoutPending}
                className="bg-party-charcoal text-white hover:bg-party-charcoal/90"
              >
                {bookings.bookingsSection.checkout}
              </Button>
            ) : null}
            {canCancelBooking && onCancelBooking ? (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => onCancelBooking(booking._id)}
                icon={<X className="size-4" />}
              >
                {disputes.actions.cancelBooking}
              </Button>
            ) : null}
            {canOpenDispute && onOpenDispute ? (
              <DisputeButton
                bookingId={booking._id}
                updatedAt={booking.updatedAt}
                onOpenDispute={() => onOpenDispute(booking._id)}
              />
            ) : null}
            {BOOKING_REQUEST_CARD_ACTION_BUTTONS({
              viewerRole: user?.role,
              nextAction,
              nextActionLabel,
              nextAcceptStatus,
              nextDeclineStatus,
              isPending,
              isOpeningChat,
              handleAcceptClick,
              handleDeclineClick,
              handleMessageCustomerClick
            })
              .filter(({ show }) => show)
              .map(({ key, props }) => (
                <Button key={key} {...props} />
              ))}
          </div>
        </footer>
      </article>

      {user?.role === USER_ROLE.VENDOR ? (
        <ConfirmationModal
          isOpen={isAcceptModalOpen}
          onClose={() => setAcceptModalOpen(false)}
          label={confirmModalContent.label}
          description={confirmModalContent.description}
          primaryBtnLabel={confirmModalPrimaryLabel}
          primaryBtnAction={handleConfirmAccept}
          secondaryBtnLabel={bookings.modals.cancel}
          secondaryBtnAction={() => setAcceptModalOpen(false)}
          state={MODAL_STATE.SUCCESS}
          loading={isPending}
        />
      ) : null}

      {user?.role === USER_ROLE.VENDOR ? (
        <ConfirmationModal
          isOpen={isDeclineModalOpen}
          onClose={() => setDeclineModalOpen(false)}
          label={bookings.modals.declineLabel}
          description={bookings.modals.declineDescription}
          primaryBtnLabel={bookings.modals.cancelBooking}
          primaryBtnAction={handleConfirmDecline}
          secondaryBtnLabel={bookings.modals.back}
          secondaryBtnAction={() => setDeclineModalOpen(false)}
          state={MODAL_STATE.WARNING}
          loading={isPending}
        />
      ) : null}
    </>
  )
}

export default BookingRequestCard
