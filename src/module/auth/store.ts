import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { AUTH_STORAGE_KEY } from '@/module/auth/constant'
import { socketService } from '@/module/messages/socket.service'
import { ROUTES } from '@/routes'

import type { SignInResponse, User } from './types'

interface AuthState {
  user: User | null
  token: string | null
  authStorage: SignInResponse | null
  setAuthStorage: (auth: SignInResponse) => void
  getUser: () => User | null
  getToken: () => string | null
  clearAuth: () => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      authStorage: null,
      user: null,
      token: null,
      setAuthStorage: (auth) =>
        set({
          authStorage: auth,
          user: auth.user,
          token: auth.token
        }),
      getUser: () => get().user,
      getToken: () => get().token,
      clearAuth: () => {
        // Disconnect socket when clearing auth
        socketService.disconnect()
        set({ authStorage: null, user: null, token: null })
      },
      logout: () => {
        // Disconnect socket on logout
        socketService.disconnect()
        window.location.assign(ROUTES.HOME)
        get().clearAuth()
      },
      isAuthenticated: () => get().token !== null
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage)
    }
  )
)
