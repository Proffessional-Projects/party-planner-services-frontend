import { formatDistanceToNow } from 'date-fns'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import BookingConfirmedDetails from '@/module/notifications/components/BookingConfirmedDetails'
import DisputeNotificationDetails from '@/module/notifications/components/DisputeNotificationDetails'
import {
  getNotificationIconStyles,
  getPrimaryButtonConfig,
  NotificationType,
  PAYMENT_STATUS
} from '@/module/notifications/constants'
import { type NotificationResponse } from '@/module/notifications/types'
import { isBookingConfirmedNotificationData } from '@/module/notifications/utils'

const { notifications } = strings

interface NotificationCardProps {
  notification?: NotificationResponse | NotificationResponse[]
  onClick?: (n: NotificationResponse) => void
  onCheckout?: (n: NotificationResponse) => void
  isLoading?: boolean
  emptyMessage?: string
}

export const NotificationCta = ({
  notification,
  onClick
}: {
  onClick?: (n: NotificationResponse) => void
  notification: NotificationResponse
}) => {
  const { user } = useAuthStore()
  const cta = getPrimaryButtonConfig(
    notification,
    user?.role ?? USER_ROLE.CUSTOMER
  )

  if (!cta) return null

  return (
    <button
      className={cn(
        'rounded-md px-3 py-1 text-xs font-medium',
        cta.className ?? 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
      )}
      onClick={(e) => {
        e.stopPropagation()
        if (cta.kind === 'external') window.location.href = cta.href
        if (cta.kind === 'internal') window.location.href = cta.to
        onClick?.(notification)
      }}
    >
      {cta.label}
    </button>
  )
}

interface TypeBadgeProps {
  isRead: boolean
  type: NotificationType | string
}

const TypeBadge = ({ isRead, type }: TypeBadgeProps) => {
  const readClasses = isRead ? 'opacity-70' : ''
  const { bg, fg, Icon } = getNotificationIconStyles(type as NotificationType)

  return (
    <span
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-full',
        bg,
        fg,
        readClasses
      )}
    >
      <Icon className="size-4" />
    </span>
  )
}

const NotificationCard = ({
  notification,
  onClick,
  onCheckout,
  isLoading = false,
  emptyMessage
}: NotificationCardProps) => {
  const renderSkeleton = (key?: number) => (
    <div
      key={key}
      className="rounded-xl border border-neutral-200 bg-white p-4"
    >
      <div className="flex animate-pulse items-start gap-3">
        <span className="inline-flex size-6 rounded-full bg-neutral-200" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <div className="h-4 w-40 rounded bg-neutral-200" />
            <div className="size-4 rounded bg-neutral-200" />
          </div>
          <div className="mt-2 space-y-2">
            <div className="h-3 w-full rounded bg-neutral-200" />
            <div className="h-3 w-5/6 rounded bg-neutral-200" />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="h-6 w-28 rounded bg-neutral-200" />
            <div className="h-3 w-16 rounded bg-neutral-200" />
          </div>
        </div>
      </div>
    </div>
  )

  const renderEmpty = () => (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
          •
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <Typography className="font-semibold text-neutral-900">
              {notifications.title}
            </Typography>
          </div>
          <Typography className="mt-1 text-neutral-600">
            {emptyMessage || notifications.emptyMessage}
          </Typography>
        </div>
      </div>
    </div>
  )

  const renderSingle = (notification: NotificationResponse) => (
    <div
      key={notification._id}
      onClick={() => onClick?.(notification)}
      className={cn(
        'cursor-pointer rounded-xl border border-neutral-200 p-4 transition hover:shadow-sm',
        notification.isRead ? 'bg-white' : 'bg-muted'
      )}
    >
      <div className="flex items-start gap-3">
        <TypeBadge isRead={notification.isRead} type={notification.type} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <Typography className="font-semibold text-neutral-900">
              {notification.title}
            </Typography>
          </div>
          <Typography variant="extraSmall" className="mt-1 text-neutral-700">
            {notification.message}
          </Typography>

          {notification.type === NotificationType.BOOKING_CONFIRMED ||
          notification.type === NotificationType.BOOKING_CREATED ? (
            <BookingConfirmedDetails data={notification.data} />
          ) : null}
          {(notification.type === NotificationType.DISPUTE_OPENED ||
            notification.type === NotificationType.DISPUTE_REFUNDED) && (
            <DisputeNotificationDetails data={notification.data} />
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <NotificationCta
                onClick={() => onClick?.(notification)}
                notification={notification}
              />
              {notification.type === NotificationType.BOOKING_CONFIRMED &&
              onCheckout &&
              isBookingConfirmedNotificationData(notification.data) &&
              notification.data?.paymentStatus === PAYMENT_STATUS.PENDING ? (
                <button
                  type="button"
                  className="rounded-md bg-party-charcoal px-3 py-1 text-xs font-medium text-white hover:opacity-90"
                  onClick={(e) => {
                    e.stopPropagation()
                    onCheckout(notification)
                  }}
                >
                  {notifications.checkout}
                </button>
              ) : null}
            </div>
            <Typography variant="extraSmall" className="text-neutral-400">
              {formatDistanceToNow(notification.createdAt)}
            </Typography>
          </div>
        </div>
      </div>
    </div>
  )

  if (isLoading) {
    return (
      <>{Array.from(Array(4).keys()).map((index) => renderSkeleton(index))}</>
    )
  }

  if (Array.isArray(notification)) {
    if (notification.length === 0) return renderEmpty()
    return <>{notification.map(renderSingle)}</>
  }

  // Single mode
  if (!notification) return renderEmpty()
  return renderSingle(notification)
}

export default NotificationCard
