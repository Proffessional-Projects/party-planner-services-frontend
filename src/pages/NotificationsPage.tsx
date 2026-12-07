import { useMemo, useState } from 'react'

import PaginationWrapper from '@/components/core/Pagination'
import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import strings from '@/locales/en.json'
import { useCreateBookingCheckout } from '@/module/bookings/hooks'
import { DEFAULT_PAGE_SIZE } from '@/module/common/constants/common'
import NotificationCard from '@/module/notifications/components/NotificationCard'
import {
  NotificationTabKey,
  NotificationType,
  PAYMENT_STATUS,
  READ_TABS
} from '@/module/notifications/constants'
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotificationsList,
  useUnreadNotificationsCount
} from '@/module/notifications/hooks'
import { type NotificationResponse } from '@/module/notifications/types'
import { isBookingConfirmedNotificationData } from '@/module/notifications/utils'

const Notifications = () => {
  const [activeTab, setActiveTab] = useState<NotificationTabKey>(
    NotificationTabKey.ALL
  )
  const [page, setPage] = useState(1)

  const isReadFilter = useMemo(() => {
    if (activeTab === NotificationTabKey.UNREAD) return false
    if (activeTab === NotificationTabKey.READ) return true
    return undefined
  }, [activeTab])

  const { data: paginated, isLoading } = useNotificationsList({
    page,
    limit: DEFAULT_PAGE_SIZE,
    isRead: isReadFilter
  })
  const notifications = paginated?.data?.notifications ?? []
  const pagination = paginated?.data?.pagination

  const { data: unreadCountResp } = useUnreadNotificationsCount()
  const unreadCount = unreadCountResp?.data?.unreadCount ?? 0

  const { mutateAsync: markAllAsRead, isPending: isMarkingAll } =
    useMarkAllNotificationsAsRead()
  const { mutateAsync: markAsRead } = useMarkNotificationAsRead()
  const { mutateAsync: createCheckout } = useCreateBookingCheckout()

  const handleMarkAllAsRead = async () => {
    await markAllAsRead()
  }

  const handleNotificationClick = async (n: NotificationResponse) => {
    if (!n.isRead) {
      await markAsRead(n._id)
    }
  }

  const handleCheckout = async (n: NotificationResponse) => {
    if (n.type !== NotificationType.BOOKING_CONFIRMED) return
    if (!isBookingConfirmedNotificationData(n.data)) return
    const { bookingId, paymentStatus } = n.data
    if (paymentStatus === PAYMENT_STATUS.PAID) return
    if (!bookingId) return

    if (!n.isRead) {
      await markAsRead(n._id)
    }

    const checkout = await createCheckout({ bookingId })
    if (checkout?.url) {
      window.location.href = checkout.url
    }
  }

  return (
    <div className="w-full">
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as NotificationTabKey)}
        className="w-full"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-6">
          <div className="flex items-center gap-4">
            <Typography
              variant="title"
              className="font-semibold text-neutral-900"
            >
              {strings.notifications.title}
            </Typography>
            {unreadCount > 0 && (
              <Typography
                variant="verySmall"
                className="rounded-full bg-destructive/10 px-2.5 py-0.5 font-medium text-destructive"
              >
                {unreadCount} Unread
              </Typography>
            )}
          </div>
          <Button
            onClick={handleMarkAllAsRead}
            className="w-max rounded-md py-3"
            disabled={!unreadCount || isMarkingAll}
            isLoading={isMarkingAll}
          >
            {strings.notifications.markAllAsRead}
          </Button>
        </div>

        <TabsList className="scrollbar-hide h-12 w-fit justify-start gap-1 overflow-x-scroll rounded-lg bg-muted p-1 shadow-sm">
          {READ_TABS.map((tab) => (
            <TabsTrigger
              key={tab.key}
              value={tab.key}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-muted-foreground data-[state=active]:bg-pastel-pink/70 data-[state=active]:text-party-charcoal md:text-sm"
            >
              <span>{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {READ_TABS.map((tab) => (
          <TabsContent key={tab.key} value={tab.key}>
            <div className="space-y-4 overflow-y-auto rounded-lg">
              <NotificationCard
                isLoading={isLoading}
                notification={notifications}
                onClick={handleNotificationClick}
                onCheckout={handleCheckout}
              />
            </div>

            {pagination ? (
              <div className="mt-4 flex justify-center">
                <PaginationWrapper
                  currentPage={pagination.currentPage}
                  totalPages={pagination.totalPages}
                  onPageChange={setPage}
                />
              </div>
            ) : null}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export default Notifications
