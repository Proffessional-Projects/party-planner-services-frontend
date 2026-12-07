// src/hooks/useSocket.ts
import { useEffect, useState } from 'react'

import { socketService } from './socket.service'

export const useSocket = (threadId?: string) => {
  const [isConnected, setIsConnected] = useState(false)

  // Check connection status periodically
  useEffect(() => {
    setIsConnected(socketService.isConnected())

    const interval = setInterval(() => {
      setIsConnected(socketService.isConnected())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Auto-join room when threadId provided
  useEffect(() => {
    if (!threadId || !isConnected) return

    socketService.joinRoom(threadId)

    return () => {
      socketService.leaveRoom(threadId)
    }
  }, [threadId, isConnected])

  const sendMessage = (content: string) => {
    if (!threadId) return false
    return socketService.sendMessage(threadId, content)
  }

  return { isConnected, sendMessage }
}
