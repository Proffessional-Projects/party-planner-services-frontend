import { MapPin } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { normalizeArrayField } from '@/module/common/utils/common'
import { LISTING_STATUS } from '@/module/listing/constants/enums'
import type { CreateListingResponse } from '@/module/listing/types'
import {
  DEFAULT_DELIVERY_ICON,
  DELIVERY_ICON_BY_OPTION
} from '@/module/listing/utils'

const { listing: listingStrings } = strings

interface ListingCardContentProps {
  titleClassName?: string
  listing: CreateListingResponse
  // isOutOfStock: boolean
  // isLowStock: boolean
  // canShowInventory: boolean
  showStatusMessage?: boolean
  showDescription?: boolean
}

const ListingCardContent = ({
  titleClassName,
  listing,
  // isOutOfStock,
  // isLowStock,
  // canShowInventory,
  showStatusMessage = false,
  showDescription = true
}: ListingCardContentProps) => {
  const DeliveryIcon = listing.deliveryOptions
    ? (DELIVERY_ICON_BY_OPTION[listing.deliveryOptions] ??
      DEFAULT_DELIVERY_ICON)
    : null

  const categoryKeys = normalizeArrayField(listing.category, {
    removeFalsy: true
  })

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <Typography
            className={cn(
              'line-clamp-2 text-sm font-semibold text-party-charcoal',
              titleClassName
            )}
          >
            {listing.title}
          </Typography>
          <div className="line-clamp-1 flex items-center gap-1 text-xs text-party-gray">
            <MapPin className="size-3" />
            <span className="line-clamp-1">
              {listing.location.address || 'No Location Added'}
            </span>
          </div>
        </div>
      </div>

      {showDescription && listing.description && (
        <Typography
          variant="extraSmall"
          className="line-clamp-2 whitespace-pre-wrap text-party-gray"
        >
          {listing.description}
        </Typography>
      )}

      {showStatusMessage &&
        listing.status &&
        listing.status !== LISTING_STATUS.APPROVED && (
          <Typography
            variant="extraSmall"
            className={cn('rounded-lg px-3 py-2 font-medium', {
              'bg-red-50 text-red-700':
                listing.status === LISTING_STATUS.REJECTED,
              'bg-amber-50 text-amber-700':
                listing.status === LISTING_STATUS.PENDING,
              'bg-slate-100 text-slate-700':
                listing.status === LISTING_STATUS.SUSPENDED
            })}
          >
            {
              listingStrings.listingsSection.statusMessages[
                listing.status.toLowerCase() as keyof typeof listingStrings.listingsSection.statusMessages
              ]
            }
          </Typography>
        )}

      <div className="flex flex-wrap gap-2 text-[11px]">
        <span className="rounded-full bg-muted px-3 py-1 text-party-gray">
          {listing.listingType.charAt(0).toUpperCase() +
            listing.listingType.slice(1)}
        </span>
        {listing.deliveryOptions && (
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-party-gray">
            {DeliveryIcon ? <DeliveryIcon className="size-3" /> : null}
            {listing.deliveryOptions.toLowerCase().replace(/_/g, ' / ')}
          </span>
        )}
        {/* {canShowInventory && (
          <ListingCardInventoryBadge
            listing={listing}
            isOutOfStock={isOutOfStock}
            isLowStock={isLowStock}
          />
        )} */}
        {categoryKeys.map((cat, idx) => (
          <span
            key={`${cat}-${idx}`}
            className="rounded-full bg-pastel-pink/70 px-3 py-1 font-medium text-party-charcoal"
            title={cat}
          >
            {cat}
          </span>
        ))}
      </div>
    </>
  )
}

export default ListingCardContent
