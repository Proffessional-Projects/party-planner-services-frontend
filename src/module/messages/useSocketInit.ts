import { useEffect } from 'react'

import { useAuthStore } from '@/module/auth/store'

import { socketService } from './socket.service'

/**
 * Global socket initialization hook
 * Initializes socket connection when user logs in
 * Disconnects socket when user logs out
 */
export const useSocketInit = () => {
  const { token, user } = useAuthStore()

  useEffect(() => {
    // Initialize socket when user is authenticated
    if (token && user?._id) {
      socketService.initialize(user._id)
    } else {
      // Disconnect socket when user is not authenticated
      socketService.disconnect()
    }

    // Cleanup: disconnect socket on unmount or when auth changes
    return () => {
      if (!token || !user?._id) {
        socketService.disconnect()
      }
    }
  }, [token, user?._id])
}
