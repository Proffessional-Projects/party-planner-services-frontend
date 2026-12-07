import dayjs from 'dayjs'
import { Mail, RefreshCcw, ShieldCheck } from 'lucide-react'

import Modal from '@/components/core/Modal'
import Status from '@/components/core/Status'
import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { getDeliveryOptionLabel } from '@/module/bookings/utils'
import { StatusBadgeVariant } from '@/module/common/constants/common'
import { normalizeArrayField } from '@/module/common/utils/common'
import { DISPUTE_STATUS } from '@/module/dispute/constants'
import { useDispute } from '@/module/dispute/hooks'
import type { Dispute } from '@/module/dispute/types'
import { getDisputeStatusBadgeVariant } from '@/module/dispute/utils'
import { PAYMENT_STATUS } from '@/module/notifications/constants'

interface DisputeInformationProps {
  open: boolean
  handleCloseModal: () => void
  disputeId: string
  handleResolve: (dispute: Dispute) => void
  handleRefund: (dispute: Dispute) => void
  handleSendEmail: (dispute: Dispute) => void
  isResolving: boolean
  isRefunding: boolean
}

interface InfoFieldProps {
  label: string
  value: string | React.ReactNode
  className?: string
}

interface InfoSectionProps {
  title: string
  children: React.ReactNode
}

const InfoField = ({ label, value, className = '' }: InfoFieldProps) => (
  <div className={`text-party-charcoal ${className}`}>
    <span className="font-semibold">{label}:</span> {value}
  </div>
)

const InfoSection = ({ title, children }: InfoSectionProps) => (
  <div className="space-y-1 rounded-lg bg-muted px-3 py-2">
    <Typography className="font-semibold text-party-charcoal">
      {title}
    </Typography>
    {children}
  </div>
)

const DisputeInformation = ({
  open,
  handleCloseModal,
  disputeId,
  handleResolve,
  handleRefund,
  handleSendEmail,
  isResolving,
  isRefunding
}: DisputeInformationProps) => {
  const { data: selectedDispute, isLoading } = useDispute(disputeId)

  const formatDate = (value?: string) =>
    value ? dayjs(value).format('MMM DD, YYYY') : '-'

  if (!selectedDispute || isLoading) {
    return (
      <Modal open={open} handleCloseModal={handleCloseModal} isLoading>
        <div className="space-y-2 text-sm text-party-gray">
          <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      </Modal>
    )
  }

  const booking = selectedDispute.bookingId
  const listing = booking.listingId
  const categories = normalizeArrayField(booking.listingCategory, {
    removeFalsy: true
  })

  const paymentVariant: StatusBadgeVariant | undefined =
    booking.paymentStatus === 'paid' || booking.isPaid
      ? StatusBadgeVariant.Emerald
      : StatusBadgeVariant.Red

  const paymentStatusLabel =
    booking.paymentStatus ??
    (booking.isPaid ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.PENDING)

  const canShowActionButtons =
    selectedDispute.status !== DISPUTE_STATUS.RESOLVED &&
    selectedDispute.status !== DISPUTE_STATUS.REFUNDED &&
    selectedDispute.status !== DISPUTE_STATUS.CLOSED

  return (
    <Modal
      open={open}
      handleCloseModal={handleCloseModal}
      isLoading={isResolving}
      contentClassName="max-h-[85vh] overflow-y-scroll max-w-full md:max-w-2xl"
    >
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <Typography variant="subtitle" className="text-lg font-semibold">
            {strings.disputes.title}
          </Typography>
          <Status
            variant={getDisputeStatusBadgeVariant(selectedDispute.status)}
            label={
              selectedDispute.status.charAt(0).toUpperCase() +
              selectedDispute.status.slice(1).replace(/_/g, ' ').toLowerCase()
            }
          />
        </div>
        <div className="grid gap-4 text-sm text-party-gray">
          <InfoSection title={strings.disputes.labels.booking}>
            <div className="grid gap-1 md:grid-cols-2">
              <InfoField
                label={strings.disputes.labels.title}
                value={booking.listingTitle}
              />
              <Typography variant="extraSmall" className="flex flex-wrap gap-2">
                <span className="font-semibold text-party-charcoal">
                  {strings.disputes.labels.categories}:
                </span>{' '}
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <span
                      key={cat}
                      className="h-fit rounded-full bg-pastel-pink/70 px-2 py-0.5 text-[10px] font-medium text-party-charcoal"
                      title={cat}
                    >
                      {cat}
                    </span>
                  ))
                ) : (
                  <span className="text-party-gray">
                    {strings.disputes.labels.noCategory}
                  </span>
                )}
              </Typography>
              <InfoField
                label={strings.disputes.labels.type}
                value={listing?.listingType ?? '-'}
              />
              <InfoField
                label={strings.disputes.labels.price}
                value={`$${booking.price}`}
              />
              <InfoField
                label={strings.disputes.labels.date}
                value={formatDate(booking.date)}
              />
              <InfoField
                label={strings.disputes.labels.time}
                value={booking.time ?? '-'}
              />
              <InfoField
                label={strings.disputes.labels.duration}
                value={booking.duration ?? '-'}
              />
              <InfoField
                label={strings.disputes.labels.delivery}
                value={
                  booking.listingDeliveryOptions
                    ? getDeliveryOptionLabel(booking.listingDeliveryOptions)
                    : '-'
                }
              />
              <div className="flex items-center gap-2 text-party-charcoal">
                <span className="font-semibold">
                  {strings.disputes.labels.paymentStatus}:
                </span>{' '}
                <Status variant={paymentVariant} label={paymentStatusLabel} />
              </div>
              <InfoField
                label={strings.disputes.labels.disputeDeadline}
                value={formatDate(selectedDispute.disputeDeadline)}
              />
            </div>
          </InfoSection>

          <div className="grid gap-4 md:grid-cols-2">
            <InfoSection title={strings.disputes.labels.customer}>
              <InfoField
                label={strings.disputes.labels.name}
                value={selectedDispute.customerId.name}
              />
              <InfoField
                label={strings.disputes.labels.email}
                value={selectedDispute.customerId.email}
              />
              <InfoField
                label={strings.disputes.labels.phone}
                value={selectedDispute.customerId.phone}
              />
            </InfoSection>

            <InfoSection title={strings.disputes.labels.vendor}>
              <InfoField
                label={strings.disputes.labels.name}
                value={selectedDispute.vendorId.name}
              />
              <InfoField
                label={strings.disputes.labels.email}
                value={selectedDispute.vendorId.email}
              />
              <InfoField
                label={strings.disputes.labels.phone}
                value={selectedDispute.vendorId.phone ?? '-'}
              />
              <InfoField
                label={strings.disputes.labels.business}
                value={selectedDispute.vendorId.businessName ?? '-'}
              />
            </InfoSection>
          </div>

          <InfoSection title={strings.disputes.labels.locationRequests}>
            <InfoField
              label={strings.disputes.labels.listingAddress}
              value={booking.listingLocation?.address ?? '-'}
            />
            <InfoField
              label={strings.disputes.labels.customerAddress}
              value={booking.customerAddress?.address ?? '-'}
            />
            {booking.specialRequests && (
              <InfoField
                label={strings.disputes.labels.specialRequests}
                value={booking.specialRequests}
              />
            )}
          </InfoSection>

          <InfoSection title={strings.disputes.labels.dispute}>
            <InfoField
              label={strings.disputes.labels.comments}
              value={selectedDispute.comments}
            />
            {selectedDispute.adminNotes && (
              <InfoField
                label={strings.disputes.labels.adminNotes}
                value={selectedDispute.adminNotes}
              />
            )}
            <InfoField
              label={strings.disputes.labels.created}
              value={formatDate(selectedDispute.createdAt)}
            />
            <InfoField
              label={strings.disputes.labels.updated}
              value={formatDate(selectedDispute.updatedAt)}
            />
          </InfoSection>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 sm:flex-nowrap">
          <Button
            size="sm"
            onClick={() => handleSendEmail(selectedDispute)}
            icon={<Mail className="size-4" />}
            className="w-full"
          >
            {strings.disputes.actions.sendEmail}
          </Button>
          {canShowActionButtons && (
            <>
              <Button
                size="sm"
                onClick={() => handleResolve(selectedDispute)}
                disabled={isResolving}
                icon={<ShieldCheck className="size-4" />}
                className="w-full bg-green-600 hover:bg-green-600/80"
              >
                {strings.disputes.actions.resolveDispute}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleRefund(selectedDispute)}
                disabled={isRefunding}
                icon={<RefreshCcw className="size-4" />}
                className="w-full"
              >
                {strings.disputes.actions.processRefund}
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default DisputeInformation
