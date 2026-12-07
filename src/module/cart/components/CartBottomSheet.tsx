import { useMemo, useState } from 'react'
import { Package } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import BookingModal from '@/components/listingCard/BookingModal'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet'
import strings from '@/locales/en.json'
import { BOOKING_MODAL_MODE } from '@/module/bookings/constants'
import type { CreateListingResponse } from '@/module/listing/types'
import type { FOLDER_NAME } from '@/module/media/constant'
import { useMultipleFileDownloadUrls } from '@/module/media/hooks'

import { useCart, useDeleteCartItem } from '../hooks'

const { common } = strings

import type { CartItem } from '../types'
import {
  calculateCartTotals,
  getAllUniqueImages,
  getAllUniqueVendorAvatars,
  groupCartItemsByVendor,
  mapImagesToCartItems
} from '../utils'

import CartLoadingState from './CartLoadingState'
import MultiVendorBanner from './MultiVendorBanner'
import OrderSummary from './OrderSummary'
import VendorGroup from './VendorGroup'

interface CartBottomSheetProps {
  isOpen: boolean
  onClose: () => void
  enabled: boolean
}

const CartBottomSheet = ({
  isOpen,
  onClose,
  enabled
}: CartBottomSheetProps) => {
  const { data: cartResponse, isLoading } = useCart(enabled && isOpen)
  const { mutateAsync: deleteItem, isPending: isDeleting } = useDeleteCartItem()
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingCartItem, setEditingCartItem] = useState<CartItem | null>(null)
  const [editingListing, setEditingListing] =
    useState<CreateListingResponse | null>(null)

  const cartItems = useMemo(
    () => cartResponse?.data ?? [],
    [cartResponse?.data]
  )

  const groupedItems = useMemo(
    () => groupCartItemsByVendor(cartItems),
    [cartItems]
  )

  const allImages = useMemo(() => getAllUniqueImages(cartItems), [cartItems])
  const allAvatars = useMemo(
    () => getAllUniqueVendorAvatars(cartItems),
    [cartItems]
  )

  // Fetch images for all items
  const { data: imageUrls } = useMultipleFileDownloadUrls(
    allImages.length > 0
      ? {
          fileNames: allImages.map((img) => img.fileName),
          folderName: allImages[0]?.folderName as FOLDER_NAME | undefined
        }
      : null,
    allImages.length > 0 && isOpen
  )

  // Fetch vendor avatar URLs
  const { data: avatarUrls } = useMultipleFileDownloadUrls(
    allAvatars.length > 0
      ? {
          fileNames: allAvatars.map((avatar) => avatar.fileName),
          folderName: allAvatars[0]?.folderName as FOLDER_NAME | undefined
        }
      : null,
    allAvatars.length > 0 && isOpen
  )

  const itemsWithImages = useMemo(
    () =>
      mapImagesToCartItems(
        groupedItems,
        imageUrls,
        allImages,
        avatarUrls,
        allAvatars
      ),
    [groupedItems, imageUrls, allImages, avatarUrls, allAvatars]
  )

  const totals = useMemo(() => calculateCartTotals(cartItems), [cartItems])

  const totalItems = cartItems.length
  const totalVendors = Object.keys(itemsWithImages).length
  const isMultiVendor = totalVendors > 1

  const handleDeleteItem = async (itemId: string) => {
    await deleteItem(itemId)
  }

  const handleEditItem = (item: CartItem) => {
    const listing: CreateListingResponse = {
      ...item.listingId,
      _id: item.listingId._id,
      images: item.listingId.images || [],
      vendorName: item.listingId.vendorName,
      rateType: item.listingId.rateType,
      rate: item.listingId.rate || 0,
      listingType: item.listingId.listingType,
      category: item.listingId.category,
      title: item.listingId.title,
      description: item.listingId.description,
      vendorId: item.listingId.vendorId,
      location: {
        address: item.customerAddress?.address || 'No Location Added',
        latitude: item.customerAddress?.latitude || 0,
        longitude: item.customerAddress?.longitude || 0
      }
    } as CreateListingResponse

    setEditingCartItem(item)
    setEditingListing(listing)
    setIsEditModalOpen(true)
  }

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false)
    setEditingCartItem(null)
    setEditingListing(null)
  }

  const getItemCountText = () => {
    if (totalItems === 0) return null
    const itemText = totalItems === 1 ? common.cart.item : common.cart.items
    return (
      <span className="ml-2 text-lg font-normal text-muted-foreground">
        {totalItems} {itemText}
      </span>
    )
  }

  const vendorGroups = useMemo(
    () => Object.values(itemsWithImages),
    [itemsWithImages]
  )

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto p-0">
        <div className="container mx-auto px-4 py-6">
          <SheetHeader className="mb-6 flex flex-row items-center justify-between border-b pb-4">
            <SheetTitle className="text-2xl font-bold">
              {common.cart.title}
              {getItemCountText()}
            </SheetTitle>
          </SheetHeader>

          <AsyncListState
            isLoading={isLoading}
            items={vendorGroups}
            loader={<CartLoadingState />}
            emptyHeading={common.cart.emptyHeading}
            emptyIcon={<Package className="size-12" />}
          >
            {(groups) => (
              <div className="space-y-6">
                {groups.map((vendorGroup) => (
                  <VendorGroup
                    key={vendorGroup.vendorId}
                    vendorId={vendorGroup.vendorId}
                    vendorName={vendorGroup.vendorName}
                    vendorAvatar={vendorGroup.vendorAvatar}
                    items={vendorGroup.items}
                    subtotal={vendorGroup.subtotal}
                    onDeleteItem={handleDeleteItem}
                    onEditItem={handleEditItem}
                    isDeleting={isDeleting}
                  />
                ))}
                {isMultiVendor && (
                  <MultiVendorBanner
                    totalItems={totalItems}
                    totalVendors={totalVendors}
                  />
                )}
                <OrderSummary
                  totalItems={totalItems}
                  subtotal={totals.subtotal}
                  total={totals.total}
                  cartItemIds={cartItems.map((item) => item._id)}
                />
              </div>
            )}
          </AsyncListState>
        </div>
      </SheetContent>
      {editingListing && editingCartItem && (
        <BookingModal
          isOpen={isEditModalOpen}
          onClose={handleCloseEditModal}
          listing={editingListing}
          mode={BOOKING_MODAL_MODE.EDIT_CART_ITEM}
          cartItem={editingCartItem}
        />
      )}
    </Sheet>
  )
}

export default CartBottomSheet
