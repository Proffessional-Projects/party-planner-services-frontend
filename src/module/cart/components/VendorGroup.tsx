import { useState } from 'react'

import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import { MODAL_STATE } from '@/module/common/constants/common'

import type { CartItem } from '../types'

import CartItemCard from './CartItemCard'

const { common } = strings

interface VendorGroupProps {
  vendorId: string
  vendorName: string
  vendorAvatar?: string
  items: Array<{ cartItem: CartItem; imageUrl: string }>
  subtotal: number
  onDeleteItem: (itemId: string) => void
  onEditItem: (item: CartItem) => void
  isDeleting: boolean
}

const VendorGroup = ({
  vendorName,
  vendorAvatar,
  items,
  subtotal,
  onDeleteItem,
  onEditItem,
  isDeleting
}: VendorGroupProps) => {
  const [deleteCartItemId, setDeleteCartItemId] = useState<string | null>(null)

  const formatPrice = (price: number) => `$${price.toFixed(2)}`

  // Open confirmation modal for a specific cart item
  const handleDeleteItem = (itemId: string) => {
    setDeleteCartItemId(itemId)
  }

  // Close modal
  const handleCloseModal = () => setDeleteCartItemId(null)

  // Confirm deletion
  const handleConfirmDelete = () => {
    if (deleteCartItemId) {
      onDeleteItem(deleteCartItemId)
      handleCloseModal()
    }
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <ProfileAvatar
            src={vendorAvatar}
            name={vendorName}
            size="sm"
            textClassName="text-sm md:text-base font-semibold"
          />
          <Typography className="font-semibold">
            {common.cart.subtotal}: {formatPrice(subtotal)}
          </Typography>
        </div>

        <div className="space-y-4">
          {items.map(({ cartItem, imageUrl }) => (
            <CartItemCard
              key={cartItem._id}
              item={cartItem}
              imageUrl={imageUrl}
              onDelete={() => handleDeleteItem(cartItem._id)} // Pass item id here
              onEdit={onEditItem}
              isDeleting={isDeleting}
            />
          ))}
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deleteCartItemId}
        onClose={handleCloseModal}
        primaryBtnAction={handleConfirmDelete}
        primaryBtnLabel={common.remove}
        secondaryBtnAction={handleCloseModal}
        label={common.cart.removeItem}
        description={common.cart.removeItemDescription}
        state={MODAL_STATE.WARNING}
      />
    </>
  )
}

export default VendorGroup
