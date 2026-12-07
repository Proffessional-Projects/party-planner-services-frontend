import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import { formatPerHeadPrices, getRateLabel } from '@/module/bookings/utils'
import { RATE_TYPE } from '@/module/listing/constants/enums'

const { bookings } = strings

interface BookingModalSummaryProps {
  rate: number
  duration: string | null
  totalPrice: number
  rateType?: RATE_TYPE
  perHeadPrices?: Record<string, number>
  lineItems?: Array<{
    label: string
    quantity: number
    unitPrice: number
    subtotal: number
  }>
  // referenceNumber: string
}

const BookingModalSummary = ({
  rate,
  duration,
  totalPrice,
  rateType,
  perHeadPrices,
  lineItems
  // referenceNumber
}: BookingModalSummaryProps) => {
  const rateLabel = getRateLabel(rateType)
  const formattedPerHeadPrices = formatPerHeadPrices(perHeadPrices)

  // Determine which content to render based on available data
  const rateContent = (() => {
    if (lineItems && lineItems.length > 0) {
      return (
        <>
          {lineItems.map((item) => (
            <div key={item.label} className="flex justify-between">
              <Typography variant="extraSmall" className="text-party-gray">
                {item.label} ({item.quantity} × ${item.unitPrice.toFixed(2)})
              </Typography>
              <Typography
                variant="extraSmall"
                className="font-medium text-party-charcoal"
              >
                ${item.subtotal.toFixed(2)}
              </Typography>
            </div>
          ))}
        </>
      )
    }

    if (rateType === RATE_TYPE.PERHEAD && formattedPerHeadPrices.length > 0) {
      return (
        <>
          {formattedPerHeadPrices.map((item) => (
            <div key={item.key} className="flex justify-between">
              <Typography variant="extraSmall" className="text-party-gray">
                {item.label}
              </Typography>
              <Typography
                variant="extraSmall"
                className="font-medium text-party-charcoal"
              >
                ${item.value.toFixed(2)}
              </Typography>
            </div>
          ))}
        </>
      )
    }

    return (
      <div className="flex justify-between">
        <Typography variant="extraSmall" className="text-party-gray">
          {rateLabel}
        </Typography>
        <Typography
          variant="extraSmall"
          className="font-medium text-party-charcoal"
        >
          ${rate.toFixed(2)}
        </Typography>
      </div>
    )
  })()

  return (
    <>
      {/* Booking Summary */}
      <div className="space-y-3 rounded-lg bg-gray-100 p-4">
        <Typography className="text-sm font-semibold text-party-charcoal">
          {bookings.modals.bookModal.bookingSummary}
        </Typography>
        <div className="space-y-2 text-sm">
          {rateContent}
          {duration && (
            <div className="flex justify-between">
              <Typography variant="extraSmall" className="text-party-gray">
                {bookings.modals.bookModal.durationLabel}
              </Typography>
              <Typography
                variant="extraSmall"
                className="font-medium text-party-charcoal"
              >
                {duration}
              </Typography>
            </div>
          )}
          <div className="border-t border-gray-200 pt-2">
            <div className="flex justify-between">
              <Typography
                variant="extraSmall"
                className="font-semibold text-party-charcoal"
              >
                {bookings.modals.bookModal.totalPrice}
              </Typography>
              <Typography
                variant="extraSmall"
                className="text-lg font-bold text-party-charcoal"
              >
                ${totalPrice.toFixed(2)}
              </Typography>
            </div>
          </div>
        </div>
      </div>

      {/* TODO: Add payment instruction if needed */}
      {/* Payment Instruction */}
      {/* <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
        <Typography className="font-semibold text-amber-800">
          Payment Instruction
        </Typography>
        <Typography variant="extraSmall" className="flex gap-2 text-amber-800">
          {bookings.modals.bookModal.paymentInstruction}
          <span className="font-semibold">{referenceNumber}</span>
        </Typography>
      </div> */}
    </>
  )
}

export default BookingModalSummary
