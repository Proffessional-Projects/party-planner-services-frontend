// src/services/socket.service.ts
import { io, Socket } from 'socket.io-client'

class SocketService {
  private socket: Socket | null = null

  initialize(userId: string) {
    if (this.socket?.connected) return

    const baseUrl = import.meta.env.VITE_BACKEND_URL!

    this.socket = io(`${baseUrl}/chat`, {
      query: { userId: userId },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      autoConnect: true
    })

    this.setupListeners()
  }

  private setupListeners() {
    if (!this.socket) return

    this.socket.on('connect', () => {
      console.warn('Socket connected connect emit:', this.socket?.id)
    })

    this.socket.on('disconnect', (reason) => {
      console.warn('Socket disconnected:', reason)
    })

    this.socket.on('connect_error', (err) => {
      console.error('Connection error:', err.message)
    })

    // Listen for server events and convert to custom window events
    this.socket.on(
      'connected',
      (data: { userId: string; socketId: string }) => {
        window.dispatchEvent(
          new CustomEvent('socket:connected', { detail: data })
        )
      }
    )

    this.socket.on('room-joined', (data: { roomId: string }) => {
      window.dispatchEvent(
        new CustomEvent('socket:room-joined', { detail: data })
      )
    })

    this.socket.on('message-received', (data: { message: unknown }) => {
      window.dispatchEvent(
        new CustomEvent('socket:message-received', { detail: data.message })
      )
    })

    this.socket.on(
      'messages-read',
      (data: { roomId: string; messageIds: string[]; readBy: string }) => {
        window.dispatchEvent(
          new CustomEvent('socket:messages-read', { detail: data })
        )
      }
    )

    this.socket.on('room-updated', (data: { room: unknown }) => {
      window.dispatchEvent(
        new CustomEvent('socket:room-updated', { detail: data })
      )
    })

    this.socket.on('error', (error: { message: string; code?: string }) => {
      console.error('Socket error:', error.message, error.code)
      window.dispatchEvent(new CustomEvent('socket:error', { detail: error }))
    })
  }

  sendMessage(threadId: string, content: string) {
    if (!this.socket?.connected) {
      console.warn('Socket not connected, cannot send message')
      return false
    }

    console.warn('Sending message:', { roomId: threadId, content })

    this.socket.emit('send-message', { roomId: threadId, content })
    return true
  }

  joinRoom(roomId: string) {
    if (!this.socket?.connected) {
      console.warn('Socket not connected, cannot join room')
      return false
    }

    console.warn('joinRoom', roomId)
    this.socket.emit('join-room', { roomId })
    return true
  }

  leaveRoom(threadId: string) {
    if (!this.socket?.connected) {
      return false
    }

    this.socket.emit('leave-room', threadId)
    return true
  }

  markAsRead(roomId: string, messageIds?: string[]) {
    if (!this.socket?.connected) {
      console.warn('Socket not connected, cannot mark as read')
      return false
    }

    const payload: { roomId: string; messageIds?: string[] } = { roomId }
    if (messageIds && messageIds.length > 0) {
      payload.messageIds = messageIds
    }

    this.socket.emit('mark-as-read', payload)
    return true
  }

  disconnect() {
    this.socket?.disconnect()
    this.socket = null
  }

  isConnected() {
    return this.socket?.connected ?? false
  }

  getSocket() {
    return this.socket
  }
}

export const socketService = new SocketService()
