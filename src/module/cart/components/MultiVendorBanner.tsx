import { Info } from 'lucide-react'

import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'

const { common } = strings

interface MultiVendorBannerProps {
  totalItems: number
  totalVendors: number
}

const MultiVendorBanner = ({
  totalItems,
  totalVendors
}: MultiVendorBannerProps) => {
  const itemText = totalItems === 1 ? common.cart.item : common.cart.items
  const vendorText =
    totalVendors === 1 ? common.cart.vendor : common.cart.vendors

  return (
    <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3">
      <Info className="mt-0.5 size-5 text-blue-600" />
      <div className="flex-1">
        <Typography className="text-sm font-semibold text-blue-900">
          {common.cart.multiVendorBooking}
        </Typography>
        <Typography className="text-xs text-blue-700">
          {common.cart.coordinatingItems
            .replace('{{totalItems}}', String(totalItems))
            .replace('{{itemText}}', itemText)
            .replace('{{totalVendors}}', String(totalVendors))
            .replace('{{vendorText}}', vendorText)}
        </Typography>
      </div>
    </div>
  )
}

export default MultiVendorBanner
