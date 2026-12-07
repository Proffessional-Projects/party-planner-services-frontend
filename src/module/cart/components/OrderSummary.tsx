import { ArrowRight } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { POSITION } from '@/module/common/constants/common'

import { SUMMARY_ROWS } from '../constants'
import { useBookAllCartItems } from '../hooks'

const { common } = strings

interface OrderSummaryProps {
  totalItems: number
  subtotal: number
  total: number
  cartItemIds: string[]
}

const OrderSummary = ({
  totalItems,
  subtotal,
  total,
  cartItemIds
}: OrderSummaryProps) => {
  const { mutateAsync: bookAllItems, isPending: isBooking } =
    useBookAllCartItems()

  const formatPrice = (price: number) => `$${price.toFixed(2)}`
  const itemText = totalItems === 1 ? common.cart.item : common.cart.items

  const summaryRows = SUMMARY_ROWS(
    totalItems,
    itemText,
    subtotal
    // platformFee,
    // estimatedTax
  )

  const handleProceedToBook = async () => {
    if (cartItemIds.length === 0) return
    await bookAllItems({ cartItemIds })
  }

  return (
    <div className="border-t bg-white pt-4">
      <div className="space-y-3">
        <Typography className="text-lg font-semibold">
          {common.cart.orderSummary}
        </Typography>

        <div className="space-y-2 text-sm">
          {summaryRows.map(
            (row: { key: string; label: string; value: number }) => (
              <div key={row.key} className="flex justify-between">
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-medium">{formatPrice(row.value)}</span>
              </div>
            )
          )}

          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <span>{common.cart.total}</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        <Button
          className="mt-4 w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:from-pink-600 hover:to-purple-700"
          size="lg"
          onClick={handleProceedToBook}
          icon={<ArrowRight className="size-4" />}
          iconPosition={POSITION.RIGHT}
          disabled={isBooking || cartItemIds.length === 0}
        >
          {common.cart.proceedToBook}
        </Button>
      </div>
    </div>
  )
}

export default OrderSummary
