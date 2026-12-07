import { MapPin, User } from 'lucide-react'

import { normalizeArrayField } from '@/module/common/utils/common'
import { FALLBACK_IMAGE_URL } from '@/module/listing/constants/listingCards'
import type { CreateListingResponse } from '@/module/listing/types'
import {
  DEFAULT_DELIVERY_ICON,
  DELIVERY_ICON_BY_OPTION
} from '@/module/listing/utils'
import { useMultipleFileDownloadUrls } from '@/module/media/hooks'

import Typography from '../core/Typography'

interface BookingModalListingInfoProps {
  listing: CreateListingResponse
}

const BookingModalListingInfo = ({ listing }: BookingModalListingInfoProps) => {
  // Fetch presigned download URLs for listing images
  const { data: presignedUrls } = useMultipleFileDownloadUrls(
    listing.images && listing.images.length > 0
      ? {
          fileNames: listing.images.map((img) => img.fileName),
          folderName: listing.images[0]?.folderName
        }
      : null,
    listing.images !== undefined && listing.images.length > 0
  )

  const DeliveryIcon =
    DELIVERY_ICON_BY_OPTION[listing.deliveryOptions] ?? DEFAULT_DELIVERY_ICON

  const imageUrl = presignedUrls?.[0]?.url || FALLBACK_IMAGE_URL

  const categoryKeys = normalizeArrayField(listing.category, {
    removeFalsy: true
  })

  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-muted/50 p-4 sm:flex-row sm:items-center">
      <img
        src={imageUrl}
        alt={listing.title}
        onError={(event) => {
          if (event.currentTarget.src !== FALLBACK_IMAGE_URL) {
            event.currentTarget.src = FALLBACK_IMAGE_URL
          }
        }}
        className="size-fit w-full rounded-lg object-cover sm:size-28 sm:w-auto"
      />
      <div className="min-w-0 space-y-2">
        <Typography variant="subtitle" className="font-semibold">
          {listing.title}
        </Typography>
        <Typography
          variant="extraSmall"
          className="flex items-center gap-2 text-party-gray"
        >
          <MapPin className="size-4" />
          {listing.location.address || 'No Location Added'}
        </Typography>
        <Typography
          variant="extraSmall"
          className="flex items-center gap-2 text-party-gray"
        >
          <User className="size-4" />
          {listing.vendorId.name || listing.vendorName}
        </Typography>
        <div className="flex flex-wrap items-center gap-2">
          {listing.listingType && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[11px] font-bold text-party-gray">
              {listing.listingType.toLowerCase()}
            </span>
          )}
          {listing.deliveryOptions && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-[11px] font-bold text-party-gray">
              <DeliveryIcon className="size-3" />
              {listing.deliveryOptions.toLowerCase().replace(/_/g, ' / ')}
            </span>
          )}
          {categoryKeys.map((cat, idx) => (
            <span
              key={`${cat}-${idx}`}
              className="inline-flex items-center gap-1 rounded-full bg-pastel-pink/70 px-3 py-1 text-[11px] font-bold text-party-charcoal"
              title={cat}
            >
              {cat}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default BookingModalListingInfo
