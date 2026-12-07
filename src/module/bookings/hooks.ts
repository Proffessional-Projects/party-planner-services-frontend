import { useMemo } from 'react'
import { Dayjs } from 'dayjs'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { DEFAULT_PAGE_SIZE } from '../common/constants/common'

import {
  createBooking,
  createBookingCheckout,
  getBookings,
  getMonthWiseBookings,
  updateBooking
} from './services'
import type {
  Booking,
  BookingsData,
  CalendarSessionsByDate,
  CreateBookingCheckoutApiResponse,
  CreateBookingCheckoutPayload,
  CreateBookingPayload,
  MonthWiseBookingPayload,
  MonthWiseBookingsData,
  UpdateBookingVariables,
  UseBookingsParams,
  UseBookingsResult,
  UseVendorBookingsCalendarResult
} from './types'
import { buildCalendarSessionsByDate } from './utils'

export const useCreateBooking = (params?: {
  onSuccess?: (booking: Booking) => void
}) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation<
    BookingsData['bookings'][number],
    Error,
    CreateBookingPayload
  >({
    mutationKey: [REACT_QUERY_KEYS.VENDOR_BOOKINGS, 'create'],
    mutationFn: (payload) => createBooking(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VENDOR_BOOKINGS]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.MONTH_WISE_BOOKINGS]
      })
      onSuccess?.(data)
    }
  })
}

export const useCreateBookingCheckout = () => {
  return useMutation<
    CreateBookingCheckoutApiResponse['data'],
    Error,
    CreateBookingCheckoutPayload
  >({
    mutationKey: [REACT_QUERY_KEYS.VENDOR_BOOKINGS, 'checkout'],
    mutationFn: (payload) => createBookingCheckout(payload)
  })
}

export const useUpdateBooking = (params?: {
  onSuccess?: (booking: Booking) => void
}) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation<
    BookingsData['bookings'][number],
    Error,
    UpdateBookingVariables
  >({
    mutationKey: [REACT_QUERY_KEYS.VENDOR_BOOKINGS, 'update'],
    mutationFn: ({ bookingId, payload }) => updateBooking(bookingId, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VENDOR_BOOKINGS]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CUSTOMER_BOOKINGS]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.MONTH_WISE_BOOKINGS]
      })
      onSuccess?.(data)
    }
  })
}

export const useVendorBookings = (
  params: UseBookingsParams
): UseBookingsResult => {
  const { data, isLoading } = useQuery<BookingsData, Error>({
    queryKey: [REACT_QUERY_KEYS.VENDOR_BOOKINGS, 'list', params],
    queryFn: () => getBookings(params)
  })

  return {
    isLoading,
    data,
    pagination: data?.pagination
  }
}

export const useCustomerBookings = (
  params: UseBookingsParams
): UseBookingsResult => {
  const { data, isLoading } = useQuery<BookingsData, Error>({
    queryKey: [REACT_QUERY_KEYS.CUSTOMER_BOOKINGS, 'list', params],
    queryFn: () => getBookings(params)
  })

  return {
    isLoading,
    data,
    pagination: data?.pagination
  }
}

export const useVendorBookingsCalendar = (
  selectedDate: Dayjs,
  page: number
): UseVendorBookingsCalendarResult => {
  const selectedDateKey = selectedDate.format('YYYY-MM-DD')

  const { data, isLoading } = useQuery<BookingsData, Error>({
    queryKey: [
      REACT_QUERY_KEYS.VENDOR_BOOKINGS,
      REACT_QUERY_KEYS.VENDOR_BOOKINGS_CALENDAR,
      selectedDateKey,
      page
    ],
    queryFn: () =>
      getBookings({
        date: selectedDateKey,
        page,
        limit: DEFAULT_PAGE_SIZE
      })
  })

  const sessionsByDate = useMemo<CalendarSessionsByDate>(
    () => buildCalendarSessionsByDate(data?.bookings ?? []),
    [data]
  )

  return {
    isLoading,
    data,
    sessionsByDate,
    pagination: data?.pagination
  }
}

export const useMonthWiseBookings = (params: MonthWiseBookingPayload) => {
  const { data, isLoading } = useQuery<MonthWiseBookingsData, Error>({
    queryKey: [REACT_QUERY_KEYS.MONTH_WISE_BOOKINGS, params],
    queryFn: () => getMonthWiseBookings(params)
  })

  return {
    isLoading,
    data
  }
}
