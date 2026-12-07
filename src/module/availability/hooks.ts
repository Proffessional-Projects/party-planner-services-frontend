import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useAuthStore } from '@/module/auth/store'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  getAvailability,
  toggleAvailability,
  updateAvailabilityTimeSlots
} from './services'
import type {
  AvailabilityDataApi,
  AvailabilityTimeSlotsByWeekdayApi,
  ToggleAvailabilityPayload
} from './types'

export const useWeeklyAvailability = () => {
  const { data, isLoading } = useQuery<AvailabilityDataApi, Error>({
    queryKey: [
      REACT_QUERY_KEYS.VENDOR_BOOKINGS_AVAILABILITY,
      REACT_QUERY_KEYS.CURRENT_USER
    ],
    queryFn: getAvailability
  })

  return {
    data,
    isLoading
  }
}

export const useToggleAvailability = () => {
  const queryClient = useQueryClient()
  const { authStorage, setAuthStorage } = useAuthStore()

  return useMutation({
    mutationFn: (payload: ToggleAvailabilityPayload) =>
      toggleAvailability(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          REACT_QUERY_KEYS.VENDOR_BOOKINGS_AVAILABILITY,
          REACT_QUERY_KEYS.CURRENT_USER
        ]
      })

      // Update authStorage with new isAvailable value
      if (
        authStorage &&
        authStorage.user.isAvailable !== variables.isAvailable
      ) {
        setAuthStorage({
          ...authStorage,
          user: {
            ...authStorage.user,
            isAvailable: variables.isAvailable
          }
        })
      }
    }
  })
}

export const useUpdateAvailabilityTimeSlots = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: AvailabilityTimeSlotsByWeekdayApi) =>
      updateAvailabilityTimeSlots(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [
          REACT_QUERY_KEYS.VENDOR_BOOKINGS_AVAILABILITY,
          REACT_QUERY_KEYS.CURRENT_USER
        ]
      })
    }
  })
}
