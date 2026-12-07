import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import type { BOOKING_STATUS } from '@/module/bookings/constants'
import {
  STATUS_BADGE_CLASSNAMES,
  StatusBadgeVariant
} from '@/module/common/constants/common'
import type { MESSAGE_THREAD_TYPE } from '@/module/messages/types'
import type { PAYMENT_STATUS } from '@/module/notifications/constants'

interface StatusMeta {
  variant: StatusBadgeVariant
}

const BOOKING_STATUS_META: Record<BOOKING_STATUS, StatusMeta> = {
  new_requests: {
    variant: StatusBadgeVariant.Amber
  },
  confirmed: {
    variant: StatusBadgeVariant.Emerald
  },
  delivered: {
    variant: StatusBadgeVariant.Emerald
  },
  in_dispute: {
    variant: StatusBadgeVariant.Red
  },
  dispute_resolved: {
    variant: StatusBadgeVariant.Emerald
  },
  refunded: {
    variant: StatusBadgeVariant.Red
  },
  cancelled: {
    variant: StatusBadgeVariant.Red
  }
}

const MESSAGE_THREAD_STATUS_META: Record<MESSAGE_THREAD_TYPE, StatusMeta> = {
  inquiry: {
    variant: StatusBadgeVariant.Blue
  },
  booking: {
    variant: StatusBadgeVariant.Purple
  }
}

const PAYMENT_STATUS_META: Record<PAYMENT_STATUS, StatusMeta> = {
  pending: {
    variant: StatusBadgeVariant.Amber
  },
  paid: {
    variant: StatusBadgeVariant.Emerald
  },
  failed: {
    variant: StatusBadgeVariant.Red
  }
}

export type STATUS = BOOKING_STATUS | MESSAGE_THREAD_TYPE | PAYMENT_STATUS

const STATUS_META: Record<STATUS, StatusMeta> = {
  ...BOOKING_STATUS_META,
  ...MESSAGE_THREAD_STATUS_META,
  ...PAYMENT_STATUS_META
}

export const getStatusMeta = (status?: STATUS): StatusMeta | undefined => {
  if (!status) {
    return undefined
  }
  return STATUS_META[status]
}

interface StatusProps {
  status?: STATUS
  label?: string
  variant?: StatusBadgeVariant
  className?: string
}

const Status = ({ status, label, variant, className }: StatusProps) => {
  const statusMeta = getStatusMeta(status)
  const isThreadStatus = status ? status in MESSAGE_THREAD_STATUS_META : false

  // Allow rendering with a manual variant + label (e.g. numeric badges),
  // even when no known `status` is provided.
  if ((!status || !statusMeta) && !variant) {
    return null
  }

  const statusLabel = label ?? (status ? strings.status[status] : undefined)
  if (!statusLabel) return null

  const resolvedVariant = variant ?? statusMeta!.variant

  return (
    <Badge
      variant="outline"
      className={cn(
        'mt-1 w-fit rounded-full px-2.5 py-0.5 text-xs tracking-wide',
        isThreadStatus && 'mt-0 h-5 px-2 text-[10px] font-medium',
        STATUS_BADGE_CLASSNAMES[resolvedVariant],
        className
      )}
    >
      {statusLabel}
    </Badge>
  )
}

export default Status
