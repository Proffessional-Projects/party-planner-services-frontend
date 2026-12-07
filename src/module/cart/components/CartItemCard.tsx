import dayjs from 'dayjs'
import { Edit, Trash2 } from 'lucide-react'

import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import { FALLBACK_IMAGE_URL } from '@/module/listing/constants/listingCards'

import type { CartItem } from '../types'

const { common } = strings

interface CartItemCardProps {
  item: CartItem
  imageUrl: string
  onDelete: (itemId: string) => void
  onEdit: (item: CartItem) => void
  isDeleting: boolean
}

const CartItemCard = ({
  item,
  imageUrl,
  onDelete,
  onEdit,
  isDeleting
}: CartItemCardProps) => {
  const formatDate = (dateString: string) => {
    return dayjs(dateString).format('MMM D, YYYY')
  }

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`
  }

  const getPerHeadCountLabel = (key: string): string => {
    const labelMap: Record<string, string> = {
      tableLinens: 'Tableware',
      personLinens: 'Linens'
    }
    return labelMap[key] || key.charAt(0).toUpperCase() + key.slice(1)
  }

  return (
    <div className="flex items-start gap-4 rounded-lg border p-4">
      <img
        src={imageUrl}
        alt={item.listingId.title}
        className="size-16 rounded-lg object-cover"
        onError={(e) => {
          if (e.currentTarget.src !== FALLBACK_IMAGE_URL) {
            e.currentTarget.src = FALLBACK_IMAGE_URL
          }
        }}
      />

      <div className="flex-1 space-y-2">
        <Typography className="font-semibold">
          {item.listingId.title}
        </Typography>
        <Typography className="text-xs text-muted-foreground">
          {item.customerAddress.address}
        </Typography>

        {item.date && (
          <Typography className="text-xs text-muted-foreground">
            {common.cart.date}: {formatDate(item.date)}
          </Typography>
        )}
        {item.time && item.duration && (
          <Typography className="text-xs text-muted-foreground">
            {item.time} • {item.duration}
          </Typography>
        )}
        {item.perHeadCounts && Object.keys(item.perHeadCounts).length > 0 && (
          <div className="text-muted-foreground">
            {Object.entries(item.perHeadCounts).map(([key, value]) => (
              <span key={key} className="mr-2">
                {getPerHeadCountLabel(key)}: {value}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-4">
          <Typography className="text-xs text-muted-foreground">
            Total Price
          </Typography>
          <Typography className="text-sm font-medium">
            {formatPrice(item.price)}
          </Typography>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onEdit(item)}
        disabled={isDeleting}
        className="rounded-full p-2 text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
        aria-label={common.cart.editCartItem}
      >
        <Edit className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => onDelete(item._id)}
        disabled={isDeleting}
        className="rounded-full p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
        aria-label={common.cart.removeItem}
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  )
}

export default CartItemCard
