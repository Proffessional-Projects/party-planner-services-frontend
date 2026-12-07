import strings from '@/locales/en.json'
import type { CreateListingResponse } from '@/module/listing/types'

const { common } = strings

interface ListingCardInventoryBadgeProps {
  listing: CreateListingResponse
  isOutOfStock: boolean
  isLowStock: boolean
}

const ListingCardInventoryBadge = ({
  listing,
  isOutOfStock,
  isLowStock
}: ListingCardInventoryBadgeProps) => {
  const remainingStock = listing.inventory?.remaining ?? 0

  if (listing.inventory === undefined) {
    return null
  }

  if (isOutOfStock) {
    return (
      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
        {common.card.outOfStock}
      </span>
    )
  }

  if (isLowStock) {
    return (
      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
        {common.card.lowStock} • {remainingStock} {common.card.lowStockSuffix}
      </span>
    )
  }

  return (
    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
      {common.card.inStockPrefix} • {remainingStock} {common.card.inStockSuffix}
    </span>
  )
}

export default ListingCardInventoryBadge
