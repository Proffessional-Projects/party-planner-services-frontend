import { Package } from 'lucide-react'

import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'

const { common } = strings

const CartEmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Package className="mb-4 size-16 text-muted-foreground" />
      <Typography className="text-lg text-muted-foreground">
        {common.cart.emptyHeading}
      </Typography>
    </div>
  )
}

export default CartEmptyState
