import { useEffect } from 'react'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { ArrowLeft } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { useFileDownloadUrl } from '@/module/media/hooks'
import MessageInput from '@/module/messages/components/MessageInput'
import {
  MESSAGE_SOCKET_EVENT,
  MESSAGE_THREAD_TYPE_LABELS
} from '@/module/messages/constants'
import {
  useConversationScroll,
  useMessages,
  useMessageThreads
} from '@/module/messages/hooks'
import {
  MESSAGE_THREAD_TYPE,
  type MessageThread
} from '@/module/messages/types'

dayjs.extend(relativeTime)

import type { PresignDownloadRequest } from '@/module/media/types'

import { useSocket } from '../useSocket'

import MessageBubble from './MessageBubble'

const { messagesPage } = strings

interface ConversationViewProps {
  thread: MessageThread | null
  className?: string
  onBack?: () => void
}

const ConversationView = ({
  thread,
  className,
  onBack
}: ConversationViewProps) => {
  const { user } = useAuthStore()

  const {
    messages,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    loadMore,
    refreshMessages
  } = useMessages({
    threadId: thread?._id ?? '',
    userId: user?._id ?? ''
  })

  const { markAsRead } = useMessageThreads({
    userId: user?._id ?? ''
  })

  // Initialize socket connection and join room
  useSocket(thread?._id)

  // Listen for incoming messages and refresh the conversation
  useEffect(() => {
    if (!thread?._id || !user?._id) return

    const handleMessageReceived = (event: CustomEvent<any>) => {
      const socketData = event.detail
      const receivedMessage = socketData.message || socketData

      // Only process if this message is from another user and for this thread
      if (
        receivedMessage.senderId?._id !== user._id &&
        receivedMessage.roomId === thread._id
      ) {
        // Refresh messages to show the new message
        refreshMessages()

        // Mark the message as read since user is currently viewing this conversation
        markAsRead(thread._id, user._id)
      }
    }

    window.addEventListener(
      MESSAGE_SOCKET_EVENT.MESSAGE_RECEIVED,
      handleMessageReceived as EventListener
    )

    return () => {
      window.removeEventListener(
        MESSAGE_SOCKET_EVENT.MESSAGE_RECEIVED,
        handleMessageReceived as EventListener
      )
    }
  }, [thread?._id, user?._id, refreshMessages, markAsRead])

  // Handle scroll behavior
  const { scrollRef } = useConversationScroll(
    messages,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
    thread?._id
  )

  const otherParticipant = thread?.participants.find((p) => p._id !== user?._id)

  const { data: otherParticipantAvatarDownloadUrl } = useFileDownloadUrl(
    otherParticipant?.avatar as PresignDownloadRequest | null,
    !!otherParticipant?.avatar && !!thread
  )

  if (!thread) {
    return (
      <div className={cn('flex flex-1 items-center justify-center', className)}>
        <div className="text-center">
          <Typography
            variant="title"
            className="text-lg font-semibold text-party-charcoal"
          >
            {messagesPage.selectConversation}
          </Typography>
          <Typography className="mt-2 text-sm text-party-gray">
            {messagesPage.chooseMessageThread}
          </Typography>
        </div>
      </div>
    )
  }

  // Use avatar URL if available, otherwise fall back to string avatar or undefined
  const otherParticipantAvatarSrc =
    otherParticipantAvatarDownloadUrl?.url ||
    (typeof otherParticipant?.avatar === 'string'
      ? otherParticipant.avatar
      : undefined)

  const getBadgeClassName = (type: MESSAGE_THREAD_TYPE) => {
    if (type === MESSAGE_THREAD_TYPE.BOOKING) {
      return 'bg-party-charcoal text-white'
    }
    return thread.participants.find((p) => p._id === user?._id)
  }

  return (
    <div
      className={cn('flex min-h-0 flex-1 flex-col overflow-y-auto', className)}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 p-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="md:hidden"
              icon={<ArrowLeft className="size-4" />}
            />
          )}

          <ProfileAvatar
            src={otherParticipantAvatarSrc}
            name={otherParticipant?.name}
          />
          <div className="">
            <Badge
              variant="outline"
              className={cn(
                'h-5 rounded-full px-2 text-[10px] font-medium',
                getBadgeClassName(thread.type)
              )}
            >
              {MESSAGE_THREAD_TYPE_LABELS[thread.type]}
            </Badge>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
        {/* Loading indicator for older messages */}
        {isFetchingNextPage && (
          <div className="flex justify-center py-4">
            <div className="flex items-center gap-2 text-sm text-party-gray">
              <div className="size-4 animate-spin rounded-full border-2 border-party-gray border-t-transparent" />
              <span>Loading older messages...</span>
            </div>
          </div>
        )}

        <AsyncListState
          isLoading={isLoading}
          items={messages}
          loader={
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-16 animate-pulse rounded-lg bg-muted"
                />
              ))}
            </div>
          }
          emptyHeading="No messages yet"
          emptyDescription="Start the conversation!"
        >
          {(messages) => (
            <div className="space-y-4">
              {messages.map((message) => {
                const isOwnMessage = message.senderId._id === user?._id
                // Use senderId from message directly (includes avatar), fallback to participant if needed
                const sender =
                  message.senderId ||
                  thread.participants.find(
                    (p) => p._id === message.senderId._id
                  )

                return (
                  <MessageBubble
                    key={message._id}
                    message={message}
                    sender={sender}
                    senderInitials={sender?.name?.[0] ?? ''}
                    isCurrentUser={isOwnMessage}
                  />
                )
              })}
            </div>
          )}
        </AsyncListState>
      </div>

      {/* Input */}
      <MessageInput threadId={thread._id} onMessageSent={refreshMessages} />
    </div>
  )
}

export default ConversationView
