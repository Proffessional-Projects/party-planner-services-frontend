import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import { formatPerHeadPrices, getRateDisplay } from '@/module/bookings/utils'
import { RATE_TYPE } from '@/module/listing/constants/enums'

interface PriceDisplayProps {
  rate: number
  rateType?: RATE_TYPE
  perHeadPrices?: Record<string, number>
  className?: string
}

const PriceDisplay = ({
  rate,
  rateType,
  perHeadPrices,
  className
}: PriceDisplayProps) => {
  const formattedPerHeadPrices = formatPerHeadPrices(perHeadPrices)
  const isPerHead =
    rateType === RATE_TYPE.PERHEAD && formattedPerHeadPrices.length > 0

  return (
    <Typography
      variant="subtitle"
      className={cn(
        'flex flex-col gap-1 font-semibold text-party-charcoal',
        className
      )}
    >
      <Typography className="font-medium text-party-gray">Pricing:</Typography>
      {isPerHead ? (
        <div className="mt-1 space-y-0.5 text-sm">
          {formattedPerHeadPrices.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-2"
            >
              <span>{item.label}:</span>
              <span>
                {getRateDisplay(
                  rateType ?? RATE_TYPE.PERHEAD,
                  item.value,
                  (price) => `$${price.toFixed(2)}`
                )}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <>
          <span className="text-sm">
            {getRateDisplay(
              rateType ?? RATE_TYPE.PERHEAD,
              rate,
              (price) => `$${price.toFixed(2)}`
            )}
          </span>
        </>
      )}
    </Typography>
  )
}

export default PriceDisplay
