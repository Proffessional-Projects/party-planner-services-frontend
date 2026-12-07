import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  checkDisputeEligibility,
  createDispute,
  getDisputeByBookingId,
  getDisputeById,
  getDisputes,
  refundDispute,
  resolveDispute,
  updateDispute
} from './services'
import type {
  CreateDisputePayload,
  GetDisputesFilters,
  RefundDisputePayload,
  ResolveDisputePayload,
  UpdateDisputePayload
} from './types'

export const useCheckDisputeEligibility = (bookingId: string | undefined) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.DISPUTE_ELIGIBILITY, bookingId],
    queryFn: () => checkDisputeEligibility(bookingId!),
    enabled: !!bookingId
  })
}

export const useDisputes = (filters?: GetDisputesFilters) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.DISPUTES, filters],
    queryFn: () => getDisputes(filters)
  })
}

export const useDispute = (disputeId: string | undefined) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.DISPUTE, disputeId],
    queryFn: () => getDisputeById(disputeId!),
    enabled: !!disputeId
  })
}

export const useDisputeByBookingId = (bookingId: string | undefined) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.DISPUTE_BY_BOOKING, bookingId],
    queryFn: () => getDisputeByBookingId(bookingId!),
    enabled: !!bookingId
  })
}

export const useCreateDispute = (params?: { onSuccess?: () => void }) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.DISPUTES, 'create'],
    mutationFn: (payload: CreateDisputePayload) => createDispute(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTES]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTE_ELIGIBILITY]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTE_BY_BOOKING]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.CUSTOMER_BOOKINGS]
      })
      onSuccess?.()
    }
  })
}

export const useUpdateDispute = (params?: { onSuccess?: () => void }) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.DISPUTES, 'update'],
    mutationFn: ({
      disputeId,
      payload
    }: {
      disputeId: string
      payload: UpdateDisputePayload
    }) => updateDispute(disputeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTES]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTE]
      })
      onSuccess?.()
    }
  })
}

export const useResolveDispute = (params?: { onSuccess?: () => void }) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.DISPUTES, 'resolve'],
    mutationFn: ({
      disputeId,
      payload
    }: {
      disputeId: string
      payload: ResolveDisputePayload
    }) => resolveDispute(disputeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTES]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTE]
      })
      onSuccess?.()
    }
  })
}

export const useRefundDispute = (params?: { onSuccess?: () => void }) => {
  const { onSuccess } = params ?? {}
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.DISPUTES, 'refund'],
    mutationFn: ({
      disputeId,
      payload
    }: {
      disputeId: string
      payload: RefundDisputePayload
    }) => refundDispute(disputeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTES]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.DISPUTE]
      })

      onSuccess?.()
    }
  })
}
