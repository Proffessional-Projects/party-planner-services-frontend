import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  CreateDisputeApiResponse,
  CreateDisputePayload,
  Dispute,
  DisputesData,
  EligibilityResponse,
  GetDisputesApiResponse,
  GetDisputesFilters,
  GetEligibilityApiResponse,
  RefundDisputePayload,
  ResolveDisputePayload,
  UpdateDisputePayload
} from './types'

export const checkDisputeEligibility = async (
  bookingId: string
): Promise<EligibilityResponse> => {
  const response = await axiosInstance.get<GetEligibilityApiResponse>(
    ENDPOINTS.DISPUTE_ELIGIBILITY.replace(':bookingId', bookingId)
  )

  return response.data.data
}

export const createDispute = async (
  payload: CreateDisputePayload
): Promise<Dispute> => {
  const response = await axiosInstance.post<CreateDisputeApiResponse>(
    ENDPOINTS.DISPUTES,
    payload
  )

  return response.data.data
}

export const getDisputes = async (
  filters?: GetDisputesFilters
): Promise<DisputesData> => {
  const response = await axiosInstance.get<GetDisputesApiResponse>(
    ENDPOINTS.DISPUTES,
    {
      params: filters
    }
  )

  return response.data.data
}

export const getDisputeById = async (disputeId: string): Promise<Dispute> => {
  const response = await axiosInstance.get<CreateDisputeApiResponse>(
    ENDPOINTS.DISPUTE_ID.replace(':id', disputeId)
  )

  return response.data.data
}

export const getDisputeByBookingId = async (
  bookingId: string
): Promise<Dispute> => {
  const response = await axiosInstance.get<CreateDisputeApiResponse>(
    ENDPOINTS.DISPUTE_BY_BOOKING_ID.replace(':bookingId', bookingId)
  )

  return response.data.data
}

export const updateDispute = async (
  disputeId: string,
  payload: UpdateDisputePayload
): Promise<Dispute> => {
  const response = await axiosInstance.patch<CreateDisputeApiResponse>(
    ENDPOINTS.DISPUTE_ID.replace(':id', disputeId),
    payload
  )

  return response.data.data
}

export const resolveDispute = async (
  disputeId: string,
  payload: ResolveDisputePayload
): Promise<Dispute> => {
  const response = await axiosInstance.post<CreateDisputeApiResponse>(
    ENDPOINTS.DISPUTE_RESOLVE.replace(':id', disputeId),
    payload
  )

  return response.data.data
}

export const refundDispute = async (
  disputeId: string,
  payload: RefundDisputePayload
): Promise<Dispute> => {
  const response = await axiosInstance.post<CreateDisputeApiResponse>(
    ENDPOINTS.DISPUTE_REFUND.replace(':id', disputeId),
    payload
  )

  return response.data.data
}
