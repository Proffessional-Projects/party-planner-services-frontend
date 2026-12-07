import { useEffect, useRef } from 'react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useAuthStore } from '@/module/auth/store'
import type { User } from '@/module/auth/types'
import { useMutation, useQuery } from '@tanstack/react-query'

import { changePassword, getUser, updateUser } from './services'
import type { ChangePasswordRequest, UpdateUserDto } from './types'
import { patchUser } from './utils'

export const useUpdateUser = () => {
  const { authStorage, setAuthStorage } = useAuthStore()

  return useMutation<User | null, Error, UpdateUserDto>({
    mutationFn: updateUser,
    onSuccess: (data, variables) => {
      if (!authStorage?.user) return

      const nextUser = patchUser(authStorage.user, variables, data)

      setAuthStorage({ ...authStorage, user: nextUser })
    }
  })
}

export const useChangePassword = () => {
  return useMutation<null, Error, ChangePasswordRequest>({
    mutationFn: changePassword
  })
}

// Get Current User
export const useGetUser = (enabled = true) => {
  const { setAuthStorage } = useAuthStore()
  const previousUserDataRef = useRef<string | null>(null)

  const query = useQuery<User | null>({
    queryKey: [REACT_QUERY_KEYS.USER],
    queryFn: getUser,
    enabled
  })

  // Update auth store when user data changes, maintaining SignInResponse structure
  useEffect(() => {
    if (query.data) {
      // Create a simple hash of user data to detect changes (using updatedAt and key fields)
      // This allows updates when user data changes (avatar, status, etc.) even if ID is same
      const userDataHash = JSON.stringify({
        _id: query.data._id,
        updatedAt: query.data.updatedAt,
        avatar: query.data.avatar,
        status: query.data.status,
        name: query.data.name,
        email: query.data.email
      })

      // Only update if user data actually changed
      if (previousUserDataRef.current !== userDataHash) {
        previousUserDataRef.current = userDataHash

        // Get current auth storage state without creating a dependency
        const currentAuthStorage = useAuthStore.getState().authStorage

        if (currentAuthStorage) {
          // Update the auth store with the latest user data
          // Maintain SignInResponse structure: token, user, requiresOtpVerification, emailVerified
          setAuthStorage({
            token: currentAuthStorage.token,
            user: query.data,
            requiresOtpVerification: currentAuthStorage.requiresOtpVerification,
            emailVerified: currentAuthStorage.emailVerified
          })
        }
      }
    }
  }, [query.data, setAuthStorage])

  return query
}
