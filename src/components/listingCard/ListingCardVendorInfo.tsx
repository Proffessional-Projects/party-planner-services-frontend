// import { Star } from 'lucide-react'

import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
// import QuantityStepper from '@/components/fields/QuantityStepper'
import { cn } from '@/lib/utils'
import { LISTING_TYPE } from '@/module/listing/constants/enums'
import type { CreateListingResponse } from '@/module/listing/types'
import { useFileDownloadUrl } from '@/module/media/hooks'

// TODO: If there is no concept of quantity stepper remove it

interface ListingCardVendorInfoProps {
  listing: CreateListingResponse
  isVendorViewer: boolean
  listingType: LISTING_TYPE
  // isOutOfStock: boolean
  // quantity: number
  // remainingStock: number
  // onQuantityChange: (value: number) => void
  label?: string
  containerClassName?: string
  vendorAvatarUrl?: string
}

const ListingCardVendorInfo = ({
  listing,
  isVendorViewer,
  // listingType,
  // isOutOfStock,
  // quantity,
  // remainingStock,
  // onQuantityChange,
  label,
  containerClassName,
  vendorAvatarUrl: vendorAvatarUrlProp
}: ListingCardVendorInfoProps) => {
  const vendorAvatarMediaFile =
    listing.vendorId.avatar && typeof listing.vendorId.avatar === 'object'
      ? listing.vendorId.avatar
      : null

  const { data: vendorAvatarUrl } = useFileDownloadUrl(
    vendorAvatarUrlProp == null && vendorAvatarMediaFile
      ? {
          fileName: vendorAvatarMediaFile.fileName,
          folderName: vendorAvatarMediaFile.folderName
        }
      : null,
    vendorAvatarUrlProp == null && !!vendorAvatarMediaFile
  )

  const avatarFallback =
    listing.vendorId.avatarUrl ??
    (typeof listing.vendorId.avatar === 'string'
      ? listing.vendorId.avatar
      : undefined)

  const avatarSrc =
    vendorAvatarUrlProp ?? vendorAvatarUrl?.url ?? avatarFallback

  return (
    <>
      <div
        className={cn(
          'flex rounded-lg bg-muted p-2 text-xs',
          {
            'flex flex-col': label,
            'flex items-center justify-between': !label
          },
          containerClassName
        )}
      >
        {label && (
          <Typography className="mb-2 text-sm font-semibold text-party-charcoal">
            {label}
          </Typography>
        )}
        <div className="flex items-center gap-2">
          {!isVendorViewer && (
            <ProfileAvatar
              src={avatarSrc}
              name={listing.vendorId.name}
              size="sm"
              showName={false}
              containerClassName="gap-0"
            />
          )}
          <div className="space-y-0.5">
            {!isVendorViewer && (
              <Typography className="text-xs font-medium text-party-charcoal">
                {listing.vendorId.name}
              </Typography>
            )}
            {/* {listing.totalReviews !== undefined && (
              <div className="flex items-center gap-1 text-[11px] text-party-gray">
                <Star className="size-3 text-amber-400" />
                <span>
                  {listing.averageRating.toFixed(1)} (
                  {listing.totalReviews ?? 0})
                </span>
              </div>
            )} */}
          </div>
        </div>

        {/* <div className="flex items-center gap-2">
          {listingType === LISTING_TYPE.EQUIPMENT && !isOutOfStock && (
            <div className="flex items-center gap-1 rounded-full border border-muted px-2 py-1 text-[11px]">
              <QuantityStepper
                value={quantity}
                max={remainingStock}
                onChange={onQuantityChange}
                onClickInside={(event) => event.stopPropagation()}
              />
            </div>
          )}
        </div> */}
      </div>
    </>
  )
}

export default ListingCardVendorInfo
