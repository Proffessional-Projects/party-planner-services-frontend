import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  AvailabilityApiResponse,
  AvailabilityDataApi,
  AvailabilityTimeSlotsApiResponse,
  AvailabilityTimeSlotsByWeekdayApi,
  ToggleAvailabilityApiResponse,
  ToggleAvailabilityPayload
} from './types'

export const getAvailability = async (): Promise<AvailabilityDataApi> => {
  const response = await axiosInstance.get<AvailabilityApiResponse>(
    ENDPOINTS.GET_AVAILABILITY
  )

  return response.data.data
}

export const toggleAvailability = async (
  payload: ToggleAvailabilityPayload
): Promise<boolean> => {
  const response = await axiosInstance.patch<ToggleAvailabilityApiResponse>(
    ENDPOINTS.TOGGLE_AVAILABILITY,
    payload
  )

  return response.data.data.isAvailable
}

export const updateAvailabilityTimeSlots = async (
  payload: AvailabilityTimeSlotsByWeekdayApi
): Promise<AvailabilityTimeSlotsByWeekdayApi> => {
  const response = await axiosInstance.patch<AvailabilityTimeSlotsApiResponse>(
    ENDPOINTS.AVAILABILITY_TIME_SLOTS,
    payload
  )

  return response.data.data
}
