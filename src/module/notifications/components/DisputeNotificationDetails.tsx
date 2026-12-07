import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import type { DisputeNotificationData } from '@/module/notifications/types'
import { isDisputeNotificationData } from '@/module/notifications/utils'

interface DisputeNotificationDetailsProps {
  data: unknown
}

const bookingTitleFrom = (d: DisputeNotificationData): string | undefined =>
  d.bookingTitle ?? d.lisitingTitle

const DisputeNotificationDetails = ({
  data
}: DisputeNotificationDetailsProps) => {
  const { user } = useAuthStore()
  if (!isDisputeNotificationData(data)) return null

  const isVendor = user?.role === USER_ROLE.VENDOR
  const partyLabel = isVendor ? 'Customer' : 'Vendor'
  const partyName = isVendor ? data.customerName : data.vendorName
  const bookingTitle = bookingTitleFrom(data)

  if (!partyName && !bookingTitle) return null

  return (
    <div className="mt-2 rounded-lg text-xs text-neutral-700">
      <div className="grid gap-1 md:grid-cols-3">
        {partyName ? (
          <div>
            <span className="font-semibold">{partyLabel}:</span> {partyName}
          </div>
        ) : null}
        {bookingTitle ? (
          <div>
            <span className="font-semibold">Booking:</span> {bookingTitle}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default DisputeNotificationDetails
