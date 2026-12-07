import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import ListingCardActions from '@/components/listingCard/ListingCardActions'
import ListingCardContent from '@/components/listingCard/ListingCardContent'
import ListingCardImage from '@/components/listingCard/ListingCardImage'
import ListingCardVendorInfo from '@/components/listingCard/ListingCardVendorInfo'
import type { CreateListingResponse } from '@/module/listing/types'

import PriceDisplay from './PriceDisplay'

interface ListingDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  listing: CreateListingResponse
  isVendorViewer: boolean
  showActions?: boolean
  // quantity: number
  // remainingStock: number
  // isOutOfStock: boolean
  // isLowStock: boolean
  // canShowInventory: boolean
  canBookNow: boolean
  // onQuantityChange: (value: number) => void
  onAskQuestion?: () => void
  isAskQuestionLoading?: boolean
  onBookNow?: () => void
  onAddToCart?: () => void
  onAddToCartFromModal?: () => void
  onToggleFavorite?: (params: {
    listingId: string
    nextIsFavorite: boolean
  }) => void
  showMenu?: boolean
  onEditListing?: (listing: CreateListingResponse) => void
  onToggleListingStatus?: () => void
  onDeleteListing?: () => void
  onOpenAuth?: () => void
}

const ListingDetailsModal = ({
  isOpen,
  onClose,
  listing,
  isVendorViewer,
  showActions = true,
  // quantity,
  // remainingStock,
  // isOutOfStock,
  // isLowStock,
  // canShowInventory,
  canBookNow,
  // onQuantityChange,
  onAskQuestion,
  isAskQuestionLoading = false,
  onBookNow,
  onAddToCart,
  onAddToCartFromModal,
  onToggleFavorite,
  showMenu = false,
  onEditListing,
  onToggleListingStatus,
  onDeleteListing,
  onOpenAuth
}: ListingDetailsModalProps) => {
  const handleClose = (open: boolean) => {
    if (!open) {
      onClose()
    }
  }

  const handleOpenAuth = () => {
    onClose()
    onOpenAuth?.()
  }

  return (
    <Modal
      open={isOpen}
      handleCloseModal={handleClose}
      contentClassName="max-w-2xl max-h-[90vh] overflow-y-auto"
      isDismissible={true}
    >
      <div className="flex flex-col">
        {/* Image Section */}
        <ListingCardImage
          images={listing.images}
          title={listing.title}
          listing={listing}
          showMenu={showMenu}
          onEditListing={onEditListing}
          onToggleListingStatus={onToggleListingStatus}
          onDeleteListing={onDeleteListing}
          onToggleFavorite={onToggleFavorite}
          containerClassName="h-82"
          imageClassName="rounded-xl"
        />

        {/* Content Section */}
        <div className="flex flex-col gap-4 pt-4">
          {/* Content */}
          <ListingCardContent
            listing={listing}
            // isOutOfStock={isOutOfStock}
            // isLowStock={isLowStock}
            // canShowInventory={canShowInventory}
            titleClassName="text-2xl font-bold text-party-charcoal md:text-3xl"
            showDescription={false}
          />

          {/* Important Details Section */}
          <div className="space-y-2">
            <Typography className="text-sm font-semibold text-party-charcoal">
              Important details
            </Typography>
            <div className="space-y-1 text-sm text-party-gray">
              <div className="w-fit">
                <PriceDisplay
                  rate={listing.rate}
                  rateType={listing.rateType}
                  perHeadPrices={listing.perHeadPrices}
                  className="font-medium text-party-charcoal"
                />
              </div>

              {listing.description && (
                <div>
                  <Typography className="font-medium">Description:</Typography>{' '}
                  <Typography
                    variant="extraSmall"
                    className="line-clamp-none whitespace-pre-wrap text-party-charcoal"
                  >
                    {listing.description}
                  </Typography>
                </div>
              )}
            </div>
          </div>

          {/* Vendor Info */}
          {!isVendorViewer && (
            <ListingCardVendorInfo
              listing={listing}
              isVendorViewer={isVendorViewer}
              listingType={listing.listingType}
              // isOutOfStock={isOutOfStock}
              // quantity={quantity}
              // remainingStock={remainingStock}
              // onQuantityChange={onQuantityChange}
              label="Your vendor"
            />
          )}

          {/* Actions */}
          <ListingCardActions
            listing={listing}
            isVendorViewer={isVendorViewer}
            showActions={showActions}
            canBookNow={canBookNow && !isVendorViewer}
            // isOutOfStock={isOutOfStock}
            onAskQuestion={onAskQuestion}
            isAskQuestionLoading={isAskQuestionLoading}
            onBookNow={onBookNow}
            onAddToCart={onAddToCart}
            onAddToCartFromModal={onAddToCartFromModal}
            onOpenAuth={handleOpenAuth}
          />
        </div>
      </div>
    </Modal>
  )
}

export default ListingDetailsModal
