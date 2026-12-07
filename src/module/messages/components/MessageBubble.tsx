import React from 'react'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import { useFileDownloadUrl } from '@/module/media/hooks'
import type { PresignDownloadRequest } from '@/module/media/types'
import type { Message } from '@/module/messages/types'

dayjs.extend(relativeTime)

interface Sender {
  name: string
  _id: string
  avatar?: string | PresignDownloadRequest
}

interface MessageBubbleProps {
  message: Message
  sender?: Sender
  senderInitials: string
  isCurrentUser: boolean
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  sender,
  isCurrentUser
}) => {
  const { data: avatarDownloadUrl } = useFileDownloadUrl(
    sender?.avatar as PresignDownloadRequest | null,
    !!sender?.avatar
  )

  // Use avatar URL if available, otherwise fall back to string avatar or undefined
  const avatarSrc = avatarDownloadUrl?.url

  return (
    <div
      key={message._id}
      className={cn('flex gap-3', isCurrentUser && 'flex-row-reverse')}
    >
      <ProfileAvatar src={avatarSrc} name={sender?.name} showName={false} />

      <div
        className={cn(
          'flex max-w-[70%] flex-col gap-1',
          isCurrentUser && 'items-end'
        )}
      >
        <div
          className={cn(
            'rounded-2xl px-4 py-2',
            isCurrentUser
              ? 'bg-party-charcoal text-white'
              : 'bg-gray-100 text-party-charcoal'
          )}
        >
          <Typography className="!text-sm">{message.content}</Typography>
        </div>
        <Typography variant="verySmall" className="text-party-gray">
          {dayjs(message.createdAt).fromNow()}
        </Typography>
      </div>
    </div>
  )
}

export default MessageBubble
