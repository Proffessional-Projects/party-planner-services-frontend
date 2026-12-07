import {
  Calendar,
  MessageCircle,
  ShoppingBag
  // ShoppingCart
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import { LISTING_STATUS } from '@/module/listing/constants/enums'
import type { CreateListingResponse } from '@/module/listing/types'

import PriceDisplay from './PriceDisplay'

const { common } = strings

interface ListingCardActionsProps {
  listing: CreateListingResponse
  isVendorViewer: boolean
  showActions: boolean
  canBookNow: boolean
  // isOutOfStock: boolean
  onAskQuestion?: () => void
  isAskQuestionLoading?: boolean
  onBookNow?: () => void
  onAddToCart?: () => void
  showStatus?: boolean
  onAddToCartFromModal?: () => void
  onOpenAuth?: () => void
}

const ListingCardActions = ({
  listing,
  isVendorViewer,
  showActions,
  canBookNow,
  // isOutOfStock,
  onAskQuestion,
  isAskQuestionLoading = false,
  onBookNow,
  onAddToCart,
  showStatus,
  onAddToCartFromModal,
  onOpenAuth
}: ListingCardActionsProps) => {
  const { user } = useAuthStore()
  const isCustomer = user?.role === USER_ROLE.CUSTOMER
  const isAuthenticated = !!user
  // Show buttons for customers and non-authenticated users only
  // Hide buttons for vendor and admin users
  const shouldShowBookNowButton = !user || user.role === USER_ROLE.CUSTOMER

  return (
    <>
      <div className="mt-2 flex items-center justify-between text-xs">
        <PriceDisplay
          rate={listing.rate}
          rateType={listing.rateType}
          perHeadPrices={listing.perHeadPrices}
        />
        {isVendorViewer &&
          showStatus &&
          listing.status &&
          ![
            LISTING_STATUS.PENDING,
            LISTING_STATUS.REJECTED,
            LISTING_STATUS.SUSPENDED
          ].includes(listing.status) && (
            <span
              className={cn(
                'rounded-full px-3 py-1 text-[11px] font-medium',
                listing.isActive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-600'
              )}
            >
              {listing.isActive
                ? common.card.statusActive
                : common.card.statusInactive}
            </span>
          )}
        {isCustomer && (
          <Button
            size="sm"
            variant="outline"
            icon={<MessageCircle className="size-4" />}
            isLoading={isAskQuestionLoading}
            onClick={(event) => {
              event.stopPropagation()
              onAskQuestion?.()
            }}
          />
        )}
      </div>

      {showActions && (
        <div className="mt-2 flex gap-2">
          {shouldShowBookNowButton && (
            <Button
              size="sm"
              variant="default"
              className="w-full"
              icon={<Calendar className="size-4" />}
              onClick={(event) => {
                event.stopPropagation()
                if (!isAuthenticated && onOpenAuth) {
                  onOpenAuth()
                  return
                }
                // Only proceed with booking if user is authenticated and can book
                if (isAuthenticated && canBookNow) {
                  onBookNow?.()
                } else if (onOpenAuth) {
                  onOpenAuth()
                }
              }}
            >
              {common.card.bookNow}
            </Button>
          )}
          {shouldShowBookNowButton && (
            <Button
              size="sm"
              variant="secondary"
              className="w-full"
              icon={<ShoppingBag className="size-4" />}
              onClick={(event) => {
                event.stopPropagation()
                if (!isAuthenticated && onOpenAuth) {
                  onOpenAuth()
                  return
                }
                // Only proceed with add to cart if user is authenticated and can book
                if (isAuthenticated && canBookNow) {
                  if (onAddToCartFromModal) {
                    onAddToCartFromModal()
                  } else {
                    // Fallback to regular add to cart if modal handler not available
                    onAddToCart?.()
                  }
                } else if (onOpenAuth) {
                  onOpenAuth()
                }
              }}
            >
              {common.card.addToCart}
            </Button>
          )}

          {/* {!isOutOfStock && (
            <Button
              size="sm"
              variant="outline"
              icon={<ShoppingCart className="size-4" />}
              onClick={(event) => {
                event.stopPropagation()
                onAddToCart()
              }}
            >
              {common.card.addToCart}
            </Button>
          )} */}
        </div>
      )}
    </>
  )
}

export default ListingCardActions
