import { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import ListingCardActions from '@/components/listingCard/ListingCardActions'
import ListingCardContent from '@/components/listingCard/ListingCardContent'
import ListingCardImage from '@/components/listingCard/ListingCardImage'
import ListingCardVendorInfo from '@/components/listingCard/ListingCardVendorInfo'
import ListingDetailsModal from '@/components/listingCard/ListingDetailsModal'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { BOOKING_MODAL_MODE } from '@/module/bookings/constants'
import { MODAL_STATE, USER_ROLE } from '@/module/common/constants/common'
import {
  useDeleteListing,
  useToggleListingStatus
} from '@/module/listing/hooks'
import type {
  CreateListingResponse,
  ListingAuthRestrictionReason
} from '@/module/listing/types'
import { getChatRooms } from '@/module/messages/services'
import { ROUTES } from '@/routes'

import BookingModal from './BookingModal'

const { common, listing: listingStrings } = strings

interface ListingCardProps {
  listing: CreateListingResponse
  isAuthenticated?: boolean
  className?: string
  onToggleFavorite?: (params: {
    listingId: string
    nextIsFavorite: boolean
  }) => void
  onOpenDetails?: (listing: CreateListingResponse) => void
  onBookNow?: (params: { listingId: string; durationUnits: number }) => void
  onAddToCart?: (params: { listingId: string; durationUnits?: number }) => void
  onAskQuestion?: (listing: CreateListingResponse) => void
  onAuthRequired?: (reason: ListingAuthRestrictionReason) => void
  onOpenAuth?: () => void
  showActions?: boolean
  showStatus?: boolean
  showMenu?: boolean
  onEditListing?: (listing: CreateListingResponse) => void
  vendorAvatarUrl?: string
}

const ListingCard = ({
  listing,
  isAuthenticated = false,
  className,
  onToggleFavorite,
  onOpenDetails,
  onBookNow,
  onAddToCart,
  onAskQuestion,
  onAuthRequired,
  onOpenAuth,
  showActions = false,
  showMenu = false,
  showStatus = false,
  onEditListing,
  vendorAvatarUrl
}: ListingCardProps) => {
  const durationUnits = 1
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isToggleModalOpen, setIsToggleModalOpen] = useState(false)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [bookingModalMode, setBookingModalMode] = useState<BOOKING_MODAL_MODE>(
    BOOKING_MODAL_MODE.BOOK_NOW
  )
  const [isOpeningChat, setIsOpeningChat] = useState(false)
  // const [quantity, setQuantity] = useState<number>(1)

  const isVendorViewer = user?.role === USER_ROLE.VENDOR
  // const remainingStock = listing.inventory?.remaining ?? 0
  // const lowStockThreshold = listing.inventory?.lowStockThreshold ?? 3
  // const isOutOfStock = remainingStock <= 0
  // const isLowStock = !isOutOfStock && remainingStock <= lowStockThreshold
  // const canShowInventory = listing.listingType === LISTING_TYPE.EQUIPMENT

  const canBookNow = user?.role === USER_ROLE.CUSTOMER
  const canAddToCart = !isVendorViewer && isAuthenticated
  const canAskQuestion = !isVendorViewer && isAuthenticated

  const {
    mutateAsync: deleteListingMutation,
    isPending: isDeleteListingPending
  } = useDeleteListing()
  const {
    mutateAsync: toggleListingStatusMutation,
    isPending: isToggleListingStatusPending
  } = useToggleListingStatus()

  const getOtherUserIdForChat = (): string | null => {
    const vendor = listing.vendorId as unknown

    if (typeof vendor === 'string') return vendor
    if (vendor && typeof vendor === 'object') {
      const { id, _id } = vendor as { id?: string; _id?: string }
      return id ?? _id ?? null
    }

    return null
  }

  const handleAddToCart = () => {
    if (!canAddToCart) {
      onAuthRequired?.('ADD_TO_CART')
      return
    }
    // if (isOutOfStock || !onAddToCart) return
    onAddToCart?.({ listingId: listing._id, durationUnits })
  }

  const handleAskQuestion = () => {
    if (!canAskQuestion) {
      if (!isAuthenticated) {
        toast.error(common.card.signupToChat)
        onAuthRequired?.('ASK_QUESTION')
        return
      }
      onAuthRequired?.('ASK_QUESTION')
      if (!onAuthRequired) {
        navigate(ROUTES.SIGN_IN)
      }
      return
    }
    if (!user?._id) {
      toast.error(common.card.signupToChat)
      return
    }

    const currentUserId = user._id
    const otherUserId = getOtherUserIdForChat()
    if (!otherUserId || currentUserId === otherUserId) return

    if (isOpeningChat) return
    setIsOpeningChat(true)
    ;(async () => {
      try {
        const response = await getChatRooms({
          userId: currentUserId,
          otherUserId,
          listingId: listing._id
        })
        const room = response.data
        const roomId = room._id || room.id

        if (roomId) {
          navigate(ROUTES.MESSAGES, { state: { roomId } })
          onAskQuestion?.(listing)
        }
      } finally {
        setIsOpeningChat(false)
      }
    })()
  }

  const handleBookNow = () => {
    if (!canBookNow) return
    setIsDetailsModalOpen(false)
    setBookingModalMode(BOOKING_MODAL_MODE.BOOK_NOW)
    setIsBookingModalOpen(true)
    onBookNow?.({ listingId: listing._id, durationUnits })
  }

  const handleAddToCartFromModal = () => {
    if (!canBookNow) return
    setIsDetailsModalOpen(false)
    setBookingModalMode(BOOKING_MODAL_MODE.ADD_TO_CART)
    setIsBookingModalOpen(true)
  }

  const handleCardClick = () => {
    setIsDetailsModalOpen(true)
    onOpenDetails?.(listing)
  }

  const handleRequestDelete = () => {
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    await deleteListingMutation(listing._id)
    setIsDeleteModalOpen(false)
  }

  const handleRequestToggleStatus = () => {
    setIsToggleModalOpen(true)
  }

  const handleConfirmToggleStatus = async () => {
    await toggleListingStatusMutation(listing._id)
    setIsToggleModalOpen(false)
  }

  return (
    <>
      <article
        className={cn(
          'group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md',
          className
        )}
        onClick={(e) => {
          // Don't trigger if clicking on interactive elements
          const target = e.target as HTMLElement
          if (
            target.closest('button') ||
            target.closest('a') ||
            target.closest('[role="button"]')
          ) {
            return
          }
          handleCardClick()
        }}
      >
        <ListingCardImage
          images={listing.images}
          title={listing.title}
          listing={listing}
          showMenu={showMenu}
          onEditListing={onEditListing}
          onToggleListingStatus={handleRequestToggleStatus}
          onDeleteListing={handleRequestDelete}
          onToggleFavorite={onToggleFavorite}
        />

        <div className="flex flex-1 flex-col gap-3 p-5">
          <ListingCardContent
            listing={listing}
            // isOutOfStock={isOutOfStock}
            // isLowStock={isLowStock}
            // canShowInventory={canShowInventory}
            showStatusMessage={showStatus}
          />

          {!isVendorViewer && (
            <ListingCardVendorInfo
              listing={listing}
              isVendorViewer={isVendorViewer}
              listingType={listing.listingType}
              // isOutOfStock={isOutOfStock}
              // quantity={quantity}
              // remainingStock={remainingStock}
              // onQuantityChange={setQuantity}
              vendorAvatarUrl={vendorAvatarUrl}
            />
          )}

          <div className="mt-auto">
            <ListingCardActions
              listing={listing}
              isVendorViewer={isVendorViewer}
              showActions={showActions}
              canBookNow={canBookNow}
              // isOutOfStock={isOutOfStock}
              onAskQuestion={handleAskQuestion}
              isAskQuestionLoading={isOpeningChat}
              onBookNow={handleBookNow}
              onAddToCart={handleAddToCart}
              showStatus={showStatus}
              onAddToCartFromModal={handleAddToCartFromModal}
              onOpenAuth={onOpenAuth}
            />
          </div>
        </div>
      </article>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        primaryBtnAction={handleConfirmDelete}
        state={MODAL_STATE.WARNING}
        label={listingStrings.listingsSection.deleteModal.label}
        description={listingStrings.listingsSection.deleteModal.description}
        primaryBtnLabel={
          listingStrings.listingsSection.deleteModal.primaryLabel
        }
        secondaryBtnAction={() => setIsDeleteModalOpen(false)}
        loading={isDeleteListingPending}
      />

      <ConfirmationModal
        isOpen={isToggleModalOpen}
        onClose={() => setIsToggleModalOpen(false)}
        primaryBtnAction={handleConfirmToggleStatus}
        state={listing.isActive ? MODAL_STATE.WARNING : MODAL_STATE.SUCCESS}
        label={
          listing.isActive
            ? listingStrings.listingsSection.statusModal.deactivateLabel
            : listingStrings.listingsSection.statusModal.activateLabel
        }
        description={
          listing.isActive
            ? listingStrings.listingsSection.statusModal.deactivateDescription
            : listingStrings.listingsSection.statusModal.activateDescription
        }
        primaryBtnLabel={
          listing.isActive
            ? listingStrings.listingsSection.statusModal.deactivatePrimaryLabel
            : listingStrings.listingsSection.statusModal.activatePrimaryLabel
        }
        secondaryBtnAction={() => setIsToggleModalOpen(false)}
        loading={isToggleListingStatusPending}
      />

      <ListingDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        listing={listing}
        isVendorViewer={isVendorViewer}
        // quantity={quantity}
        // remainingStock={remainingStock}
        // isOutOfStock={isOutOfStock}
        // isLowStock={isLowStock}
        // canShowInventory={canShowInventory}
        canBookNow={canBookNow}
        // onQuantityChange={setQuantity}
        onAskQuestion={handleAskQuestion}
        isAskQuestionLoading={isOpeningChat}
        onBookNow={handleBookNow}
        onAddToCart={handleAddToCart}
        onAddToCartFromModal={handleAddToCartFromModal}
        onToggleFavorite={onToggleFavorite}
        showMenu={showMenu}
        onEditListing={onEditListing}
        onToggleListingStatus={handleRequestToggleStatus}
        onDeleteListing={handleRequestDelete}
        onOpenAuth={onOpenAuth}
      />

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        listing={listing}
        mode={bookingModalMode}
      />
    </>
  )
}

export default ListingCard
