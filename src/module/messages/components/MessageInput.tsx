import { useEffect, useRef, useState } from 'react'
import { SendIcon } from 'lucide-react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { useQueryClient } from '@tanstack/react-query'

import { MESSAGE_SOCKET_EVENT } from '../constants'
import { useSendMessage } from '../hooks'
import type { Message } from '../types'
import { useSocket } from '../useSocket'

const { messages } = strings

interface MessageInputProps {
  threadId: string
  className?: string
  onMessageSent?: () => void
}

const MessageInput = ({
  className,
  threadId,
  onMessageSent
}: MessageInputProps) => {
  const [message, setMessage] = useState('')
  const { isConnected } = useSocket(threadId)
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const pendingMessageRef = useRef<string | null>(null)

  // Use API hook for sending messages
  const { sendMessage, isPending } = useSendMessage(threadId)

  // Listen for socket message confirmation (for real-time updates)
  useEffect(() => {
    if (!threadId || !user?._id) return

    const handleMessageReceived = (event: CustomEvent<Message>) => {
      const receivedMessage = event.detail

      // Check if this is our pending message (match by content and sender)
      if (
        pendingMessageRef.current &&
        receivedMessage.content === pendingMessageRef.current &&
        receivedMessage.senderId._id === user._id
      ) {
        // Clear pending message ref (input already cleared by API success)
        pendingMessageRef.current = null

        // Trigger callback
        if (onMessageSent) {
          onMessageSent()
        }

        // Invalidate threads query to refresh the thread list
        queryClient.invalidateQueries({
          queryKey: [REACT_QUERY_KEYS.MESSAGES, REACT_QUERY_KEYS.THREADS]
        })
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
  }, [threadId, user?._id, onMessageSent, queryClient])

  const handleSend = async () => {
    const text = message.trim()
    if (!text || !isConnected) return

    // Store pending message for socket confirmation matching
    pendingMessageRef.current = text

    // Send via API hook
    sendMessage(text, {
      onSuccess: () => {
        // Clear input immediately after successful API call
        setMessage('')
        pendingMessageRef.current = null

        // Trigger callback
        if (onMessageSent) {
          onMessageSent()
        }
      },
      onError: () => {
        // Reset pending message on error
        pendingMessageRef.current = null
      }
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const getButtonTitle = () => {
    if (!isConnected) return 'Connecting...'
    if (!message.trim()) return 'Type a message'
    return 'Send message'
  }

  return (
    <div className={className}>
      <div className="border-t border-gray-200 bg-white p-4">
        <div className="flex items-end gap-2">
          <Input
            placeholder={messages.input.placeholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isConnected || isPending}
            className="flex-1"
          />
          <Button
            size="icon"
            variant="default"
            onClick={handleSend}
            disabled={!message.trim() || !isConnected || isPending}
            title={getButtonTitle()}
          >
            <SendIcon className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export default MessageInput
