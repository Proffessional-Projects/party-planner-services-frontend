import { Skeleton } from '@/components/ui/skeleton'

const CartLoadingState = () => {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-32 w-full" />
      ))}
    </div>
  )
}

export default CartLoadingState
