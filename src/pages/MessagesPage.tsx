import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { cn } from '@/lib/utils'
import { useAuthStore } from '@/module/auth/store'
import ConversationView from '@/module/messages/components/ConversationView'
import MessageThreadList from '@/module/messages/components/MessageThreadList'
import { useMessageThreads } from '@/module/messages/hooks'
import type { MessageThread } from '@/module/messages/types'

const MessagesPage = () => {
  const [selectedThread, setSelectedThread] = useState<MessageThread | null>(
    null
  )

  const { user } = useAuthStore()
  const location = useLocation()
  const initialRoomId = useMemo(() => {
    const state = location.state as { roomId?: string } | null
    return state?.roomId
  }, [location.state])
  const userId = user?._id ?? ''
  const { markAsRead } = useMessageThreads({ userId })

  const handleThreadSelect = (thread: MessageThread) => {
    // Update unreadCount to 0 immediately in local state
    const updatedThread = {
      ...thread,
      unreadCount: 0
    }
    setSelectedThread(updatedThread)

    // Mark as read if there are unread messages
    if (thread.unreadCount && thread.unreadCount > 0 && userId) {
      markAsRead(thread._id, userId)
    }
  }

  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex min-h-0 w-full flex-1 gap-4 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Left Panel - Thread List */}
        <div
          className={cn(
            'flex min-h-0 w-full flex-col border-r border-gray-200 md:w-80 lg:w-96',
            selectedThread && 'hidden md:flex'
          )}
        >
          <MessageThreadList
            userId={userId}
            selectedThreadId={selectedThread?._id || initialRoomId}
            initialThreadId={initialRoomId}
            onThreadSelect={handleThreadSelect}
            className="flex min-h-0 flex-1 flex-col"
          />
        </div>

        {/* Right Panel - Conversation */}
        <div className="hidden min-h-0 flex-1 flex-col md:flex">
          <ConversationView
            thread={selectedThread}
            className="min-h-0 flex-1"
          />
        </div>

        {/* Mobile: Show conversation in full screen when thread is selected */}
        {selectedThread ? (
          <div className="fixed inset-0 z-50 flex flex-col bg-white md:hidden">
            <ConversationView
              thread={selectedThread}
              className="min-h-0 flex-1"
              onBack={() => setSelectedThread(null)}
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default MessagesPage
