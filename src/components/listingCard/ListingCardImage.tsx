import { useEffect, useState } from 'react'
import { Heart, MoreVertical } from 'lucide-react'

import Dropdown from '@/components/fields/Dropdown'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import type { DropdownMenuItemShape } from '@/module/common/types'
import {
  buildListingCardMenuItems,
  FALLBACK_IMAGE_URL
} from '@/module/listing/constants/listingCards'
import type { CreateListingResponse } from '@/module/listing/types'
import type { FOLDER_NAME } from '@/module/media/constant'
import { useMultipleFileDownloadUrls } from '@/module/media/hooks'
import type { PresignDownloadRequest } from '@/module/media/types'

import ListingImageGallery from './ListingImageGallery'

const { common } = strings

interface ListingCardImageProps {
  images?: PresignDownloadRequest[]
  title: string
  listing: CreateListingResponse
  showMenu: boolean
  onEditListing?: (listing: CreateListingResponse) => void
  onToggleListingStatus?: (listing: CreateListingResponse) => void
  onDeleteListing?: (listing: CreateListingResponse) => void
  onToggleFavorite?: (params: {
    listingId: string
    nextIsFavorite: boolean
  }) => void
  containerClassName?: string
  imageClassName?: string
}

const ListingCardImage = ({
  images,
  title,
  listing,
  showMenu,
  onEditListing,
  onToggleListingStatus,
  onDeleteListing,
  onToggleFavorite,
  containerClassName,
  imageClassName
}: ListingCardImageProps) => {
  const { user } = useAuthStore()
  const [isFavorite, setIsFavorite] = useState<boolean>(
    listing.isFavorite ?? false
  )
  // API call: Fetch presigned download URLs for listing card images (browse/favorites view)
  const { data: presignedUrls, isLoading: isImagesLoading } =
    useMultipleFileDownloadUrls(
      images && images.length > 0
        ? {
            fileNames: images.map((img) => img.fileName),
            folderName: images[0]?.folderName as FOLDER_NAME | undefined
          }
        : null,
      images !== undefined && images.length > 0
    )

  const isCustomer = user?.role === USER_ROLE.CUSTOMER
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const getImageUrls = (): Record<number, string> => {
    if (presignedUrls && images) {
      return presignedUrls.reduce(
        (urls: Record<number, string>, response, index) => {
          urls[index] = response.url || FALLBACK_IMAGE_URL
          return urls
        },
        {}
      )
    } else if (images) {
      // Fallback URLs while loading or on error
      return images.reduce((urls: Record<number, string>, _, index) => {
        urls[index] = FALLBACK_IMAGE_URL
        return urls
      }, {})
    }
    return {}
  }

  const imageUrls = getImageUrls()

  const menuItems: DropdownMenuItemShape[] = buildListingCardMenuItems({
    listing,
    onEditListing,
    onToggleListingStatus,
    onDeleteListing
  })

  const handleFavoriteToggle = () => {
    const next = !isFavorite
    setIsFavorite(next)
    onToggleFavorite?.({ listingId: listing._id, nextIsFavorite: next })
  }

  useEffect(() => {
    setIsFavorite(listing.isFavorite ?? false)
  }, [listing.isFavorite])

  useEffect(() => {
    // Reset to first image when images change
    setCurrentImageIndex(0)
  }, [images])

  return (
    <div
      className={cn('relative w-full overflow-hidden', containerClassName)}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={cn(
          'relative h-64 w-full',
          images && images.length > 0 && 'mb-2'
        )}
      >
        <ListingImageGallery
          images={images}
          title={title}
          currentImageIndex={currentImageIndex}
          onImageIndexChange={setCurrentImageIndex}
          trigger={
            <button
              type="button"
              className="relative size-full"
              onClick={(event) => event.stopPropagation()}
            >
              <img
                src={imageUrls[currentImageIndex] || FALLBACK_IMAGE_URL}
                alt={title}
                onError={(event) => {
                  if (event.currentTarget.src !== FALLBACK_IMAGE_URL) {
                    event.currentTarget.src = FALLBACK_IMAGE_URL
                  }
                }}
                className={cn(
                  'size-full object-cover transition-transform group-hover:scale-105',
                  imageClassName
                )}
              />
              {isImagesLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80">
                  <Skeleton className="size-12 rounded-full" />
                </div>
              )}
            </button>
          }
        />
      </div>

      {/* Thumbnail Navigation Below Main Image */}
      {images && images.length > 0 && (
        <div className="scrollbar-hide flex gap-2 overflow-x-auto p-2">
          {images.map((image, index) => (
            <button
              key={`${image.folderName}-${image.fileName}-${index}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setCurrentImageIndex(index)
              }}
              className={cn(
                'relative flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all',
                currentImageIndex === index
                  ? 'border-party-pink ring-party-pink/20 shadow-md ring-2'
                  : 'border-transparent opacity-70 hover:border-party-gray/30 hover:opacity-100'
              )}
              aria-label={`Select image ${index + 1}`}
            >
              <div className="relative">
                <img
                  src={imageUrls[index] || FALLBACK_IMAGE_URL}
                  alt={`${title} - Image ${index + 1}`}
                  className="size-16 object-cover"
                  onError={(event) => {
                    if (event.currentTarget.src !== FALLBACK_IMAGE_URL) {
                      event.currentTarget.src = FALLBACK_IMAGE_URL
                    }
                  }}
                />
                {isImagesLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/80">
                    <Skeleton className="size-6 rounded-full" />
                  </div>
                )}
              </div>
              {currentImageIndex === index && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <div className="bg-party-pink size-2 rounded-full" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {showMenu && !isCustomer && (
        <div className="absolute right-3 top-3 z-10">
          <Dropdown
            variant="menu"
            trigger={
              <button
                type="button"
                className="inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-party-charcoal shadow-sm transition hover:bg-white"
                onClick={(event) => event.stopPropagation()}
              >
                <MoreVertical className="size-4" />
                <span className="sr-only">
                  {common.card.listingActionsLabel}
                </span>
              </button>
            }
            menuClassName="w-42"
            options={menuItems}
            onChange={() => {}} // no need for onchange
          />
        </div>
      )}

      {isCustomer && onToggleFavorite ? (
        <button
          type="button"
          className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full bg-white/80 text-party-charcoal shadow-sm transition hover:bg-white"
          onClick={(event) => {
            event.stopPropagation()
            handleFavoriteToggle()
          }}
        >
          <Heart
            className={cn(
              'size-4',
              isFavorite
                ? 'fill-destructive text-destructive'
                : 'text-party-charcoal'
            )}
          />
        </button>
      ) : null}

      {isCustomer && !onToggleFavorite ? (
        <div className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full bg-white/80 text-party-charcoal shadow-sm">
          <Heart
            className={cn(
              'size-4',
              isFavorite
                ? 'fill-destructive text-destructive'
                : 'text-party-charcoal'
            )}
          />
        </div>
      ) : null}
    </div>
  )
}

export default ListingCardImage
