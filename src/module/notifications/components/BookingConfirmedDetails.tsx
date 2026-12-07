import dayjs from 'dayjs'

import Status from '@/components/core/Status'
import { PAYMENT_STATUS } from '@/module/notifications/constants'
import {
  isBookingConfirmedNotificationData,
  isBookingCreatedNotificationData
} from '@/module/notifications/utils'

type BookingConfirmedDetailsProps = {
  data: unknown
}

const BookingConfirmedDetails = ({ data }: BookingConfirmedDetailsProps) => {
  const bookingCreated = isBookingCreatedNotificationData(data) ? data : null
  const bookingConfirmed = isBookingConfirmedNotificationData(data)
    ? data
    : null

  if (!bookingCreated && !bookingConfirmed) return null

  const date = bookingCreated?.date ?? bookingConfirmed!.date
  const time = bookingCreated?.time ?? bookingConfirmed!.time
  const listingTitle =
    bookingCreated?.listingTitle ?? bookingConfirmed!.listingTitle
  const price = bookingCreated?.price ?? bookingConfirmed!.price
  const paymentStatus =
    bookingCreated?.paymentStatus ?? bookingConfirmed?.paymentStatus

  const partyLabel = bookingCreated ? 'Customer' : 'Vendor'
  const partyName = bookingCreated
    ? bookingCreated.customerName
    : bookingConfirmed?.vendorName

  const formattedDate = dayjs(date).format('MMM D, YYYY')
  const paymentStatusLabel = paymentStatus ?? PAYMENT_STATUS.PENDING

  return (
    <div className="mt-2 rounded-lg text-xs text-neutral-700">
      <div className="grid gap-1 md:grid-cols-2 lg:grid-cols-4">
        {partyName ? (
          <div>
            <span className="font-semibold">{partyLabel}:</span> {partyName}
          </div>
        ) : null}
        {listingTitle ? (
          <div>
            <span className="font-semibold">Listing:</span> {listingTitle}
          </div>
        ) : null}
        {formattedDate || time ? (
          <div>
            <span className="font-semibold">When:</span>{' '}
            {[formattedDate, time].filter(Boolean).join(' • ')}
          </div>
        ) : null}
        <div>
          <span className="font-semibold">Payment:</span>{' '}
          <Status status={paymentStatusLabel} className="mt-0 inline-flex" />
        </div>
        <div>
          <span className="font-semibold">Price:</span> {price}
        </div>
      </div>
    </div>
  )
}

export default BookingConfirmedDetails
