import { useEffect, useRef, useState } from 'react'
import { Loader2, MessageSquare } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import useDebounce from '@/module/common/hooks/debounce'
import MessageThreadItem from '@/module/messages/components/MessageThreadItem'
import {
  MESSAGE_LIMIT,
  MESSAGE_SOCKET_EVENT
} from '@/module/messages/constants'
import { useMessageThreads } from '@/module/messages/hooks'
import {
  MESSAGE_THREAD_STATUS,
  type MessageThread
} from '@/module/messages/types'

const { messagesPage } = strings
const LOAD_MORE_SCROLL_THRESHOLD_PX = 200

interface MessageThreadListProps {
  userId: string
  selectedThreadId?: string
  initialThreadId?: string
  onThreadSelect?: (thread: MessageThread) => void
  className?: string
}

const MessageThreadList = ({
  userId,
  selectedThreadId,
  initialThreadId,
  onThreadSelect,
  className
}: MessageThreadListProps) => {
  const { user } = useAuthStore()
  const scrollRef = useRef<HTMLDivElement>(null)
  const hasSetInitialThread = useRef(false)
  const lastInitialThreadIdRef = useRef<string | undefined>(undefined)
  const hasRefreshedForInitialRef = useRef(false)
  const onThreadSelectRef = useRef(onThreadSelect)
  useEffect(() => {
    onThreadSelectRef.current = onThreadSelect
  }, [onThreadSelect])
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebounce(searchQuery, 500)

  const {
    threads,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    loadMore,
    refreshThreads
  } = useMessageThreads({
    userId,
    status: MESSAGE_THREAD_STATUS.ACTIVE,
    limit: MESSAGE_LIMIT,
    search: debouncedSearch || undefined
  })

  const handleThreadClick = (thread: MessageThread) => {
    onThreadSelect?.(thread)
  }

  // Infinite scroll handler
  useEffect(() => {
    const scrollContainer = scrollRef.current
    if (!scrollContainer) return

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer
      const isNearBottom =
        scrollHeight - scrollTop - clientHeight < LOAD_MORE_SCROLL_THRESHOLD_PX

      if (isNearBottom && hasNextPage && !isFetchingNextPage) {
        loadMore()
      }
    }

    scrollContainer.addEventListener('scroll', handleScroll)
    return () => scrollContainer.removeEventListener('scroll', handleScroll)
  }, [hasNextPage, isFetchingNextPage, loadMore])

  // Auto-select initial thread when provided (e.g. deep link, switching vendors)
  useEffect(() => {
    if (!initialThreadId) {
      lastInitialThreadIdRef.current = undefined
      return
    }

    if (initialThreadId !== lastInitialThreadIdRef.current) {
      lastInitialThreadIdRef.current = initialThreadId
      hasSetInitialThread.current = false
      hasRefreshedForInitialRef.current = false
    }

    if (hasSetInitialThread.current) return

    const initialThread = threads.find((t) => t._id === initialThreadId)
    if (initialThread) {
      hasSetInitialThread.current = true
      onThreadSelectRef.current?.(initialThread)
      return
    }

    if (!isLoading && !hasRefreshedForInitialRef.current) {
      hasRefreshedForInitialRef.current = true
      refreshThreads()
    }
  }, [initialThreadId, threads, isLoading, refreshThreads])

  // Listen for incoming messages and refresh the thread list
  useEffect(() => {
    if (!userId) return

    const handleMessageReceived = (
      event: CustomEvent<{ roomId?: string; message?: { roomId?: string } }>
    ) => {
      const socketData = event.detail
      const receivedMessage = socketData.message ?? socketData
      if (receivedMessage?.roomId) refreshThreads()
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
  }, [userId, refreshThreads])

  return (
    <div className={cn('flex min-h-0 flex-col overflow-hidden', className)}>
      <div className="space-y-3 border-b border-gray-200 p-4">
        <Typography
          variant="title"
          className="text-lg font-semibold text-party-charcoal"
        >
          {messagesPage.title}
        </Typography>
        <SearchBar
          value={searchQuery}
          setSearchQuery={setSearchQuery}
          placeholder={messagesPage.searchPlaceholder}
          className="w-full"
        />
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <AsyncListState
          isLoading={isLoading}
          items={threads}
          loader={
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-lg bg-muted"
                />
              ))}
            </div>
          }
          emptyHeading={messagesPage.emptyHeading}
          emptyDescription={messagesPage.emptyDescription}
          emptyIcon={<MessageSquare className="size-12" />}
        >
          {(resolvedThreads) => (
            <>
              <div className="divide-y divide-gray-100">
                {resolvedThreads.map((thread) => (
                  <MessageThreadItem
                    key={thread._id}
                    thread={thread}
                    isSelected={thread._id === selectedThreadId}
                    currentUserId={user?._id}
                    onClick={() => handleThreadClick(thread)}
                  />
                ))}
              </div>
              {isFetchingNextPage && (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="size-5 animate-spin text-primary" />
                  <Typography
                    variant="verySmall"
                    className="ml-2 text-party-gray"
                  >
                    {messagesPage.loadingMore}
                  </Typography>
                </div>
              )}

              {/* End of List Indicator */}
              {!hasNextPage && threads.length > 0 && (
                <div className="p-4 text-center">
                  <Typography variant="verySmall" className="text-party-gray">
                    {messagesPage.noMoreMessages}
                  </Typography>
                </div>
              )}
            </>
          )}
        </AsyncListState>
      </div>
    </div>
  )
}

export default MessageThreadList
