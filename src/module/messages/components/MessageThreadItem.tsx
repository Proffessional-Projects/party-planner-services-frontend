import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

import ProfileAvatar from '@/components/core/ProfileAvatar'
import Status from '@/components/core/Status'
import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import { useFileDownloadUrl } from '@/module/media/hooks'
import type { PresignDownloadRequest } from '@/module/media/types'
import {
  MESSAGE_THREAD_STATUS,
  MESSAGE_THREAD_TYPE_LABELS
} from '@/module/messages/constants'
import type { MessageThread } from '@/module/messages/types'

dayjs.extend(relativeTime)

interface MessageThreadItemProps {
  thread: MessageThread
  isSelected?: boolean
  currentUserId?: string
  onClick?: () => void
}

const MessageThreadItem = ({
  thread,
  isSelected = false,
  currentUserId,
  onClick
}: MessageThreadItemProps) => {
  // Get the other participant (not current user)
  const otherParticipant =
    thread.participants.find((p) => p._id !== currentUserId) ??
    thread.participants[0]

  const lastMessagePreview = thread.lastMessage?.content ?? ''

  const { data: avatarDownloadUrl } = useFileDownloadUrl(
    otherParticipant.avatar as PresignDownloadRequest | null,
    !!otherParticipant.avatar
  )

  // Use avatar URL if available, otherwise fall back to string avatar or undefined
  const avatarSrc = avatarDownloadUrl?.url

  // Format listing type for display (capitalize first letter)
  const formatListingType = (type?: string) => {
    if (!type) return ''
    return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted/50',
        isSelected && 'bg-pastel-blue/20'
      )}
    >
      <ProfileAvatar
        src={avatarSrc}
        name={otherParticipant.name}
        showName={false}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="relative flex items-start justify-between gap-2">
          <Typography
            variant="extraSmall"
            className="truncate font-semibold text-party-charcoal"
          >
            {otherParticipant.name}
          </Typography>
          <div className="absolute right-1 top-1 flex shrink-0 flex-col items-end gap-1">
            {(() => {
              const lastMessageTime =
                thread.lastMessage?.createdAt || thread.lastActivityAt
              return lastMessageTime ? (
                <Typography
                  variant="verySmall"
                  className="whitespace-nowrap text-party-gray"
                >
                  {dayjs(lastMessageTime).fromNow()}
                </Typography>
              ) : null
            })()}
            {thread.unreadCount && thread.unreadCount > 0 ? (
              <Status status={thread.type} label={String(thread.unreadCount)} />
            ) : null}
          </div>
        </div>

        {thread.listingId && (
          <Typography variant="verySmall" className="truncate text-party-gray">
            {thread.listingId.listingType
              ? `${formatListingType(thread.listingId.listingType)}: ${thread.listingId.title}`
              : thread.listingId.title}
          </Typography>
        )}

        {lastMessagePreview && (
          <Typography
            variant="verySmall"
            className="line-clamp-1 text-party-gray"
          >
            {lastMessagePreview}
          </Typography>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <Status
            label={MESSAGE_THREAD_TYPE_LABELS[thread.type]}
            status={thread.type}
          />
          {/* <Badge
            variant="outline"
            className={cn(
              'h-5 rounded-full px-2 text-[10px] font-medium',
              getBadgeClassName(thread.type)
            )}
          >
            {MESSAGE_THREAD_TYPE_LABELS[thread.type]}
          </Badge> */}
          {thread.status === MESSAGE_THREAD_STATUS.ARCHIVED && (
            <Status
              status={thread.type}
              label={MESSAGE_THREAD_TYPE_LABELS[thread.type]}
            />
          )}
        </div>
      </div>
    </button>
  )
}

export default MessageThreadItem
