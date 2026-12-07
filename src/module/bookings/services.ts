import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  BookingsData,
  CreateBookingApiResponse,
  CreateBookingCheckoutApiResponse,
  CreateBookingCheckoutPayload,
  CreateBookingPayload,
  GetBookingsApiResponse,
  GetBookingsFilters,
  MonthWiseBookingPayload,
  MonthWiseBookingsApiResponse,
  MonthWiseBookingsData,
  UpdateBookingApiResponse,
  UpdateBookingPayload
} from './types'

export const createBooking = async (
  payload: CreateBookingPayload
): Promise<BookingsData['bookings'][number]> => {
  const response = await axiosInstance.post<CreateBookingApiResponse>(
    ENDPOINTS.CREATE_BOOKING,
    payload
  )

  return response.data.data
}

export const getBookings = async (
  filters?: GetBookingsFilters
): Promise<BookingsData> => {
  const response = await axiosInstance.get<GetBookingsApiResponse>(
    ENDPOINTS.GET_BOOKINGS,
    {
      params: filters
    }
  )

  return response.data.data
}

export const getMonthWiseBookings = async (
  params: MonthWiseBookingPayload
): Promise<MonthWiseBookingsData> => {
  const response = await axiosInstance.get<MonthWiseBookingsApiResponse>(
    ENDPOINTS.MONTH_WISE_BOOKINGS,
    {
      params
    }
  )

  return response.data.data
}

export const updateBooking = async (
  bookingId: string,
  payload: UpdateBookingPayload
): Promise<BookingsData['bookings'][number]> => {
  const endpoint = ENDPOINTS.BOOKING_ID.replace(':id', bookingId)

  const response = await axiosInstance.patch<UpdateBookingApiResponse>(
    endpoint,
    payload
  )

  return response.data.data
}

export const createBookingCheckout = async (
  payload: CreateBookingCheckoutPayload
): Promise<CreateBookingCheckoutApiResponse['data']> => {
  const response = await axiosInstance.post<CreateBookingCheckoutApiResponse>(
    ENDPOINTS.BOOKING_CHECKOUT,
    payload
  )
  return response.data.data
}
