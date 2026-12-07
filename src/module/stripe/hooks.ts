import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery } from '@tanstack/react-query'

import {
  getStripeCurrentBalance,
  getStripeLoginLink,
  getStripeOnboardingLink,
  getStripeOnboardingStatus
} from './services'
import type {
  StripeCurrentBalanceResponse,
  StripeOnboardingStatusResponse
} from './types'

export const useStripeOnboardingStatus = (options?: { enabled?: boolean }) => {
  return useQuery<StripeOnboardingStatusResponse, Error>({
    queryKey: [REACT_QUERY_KEYS.STRIPE_ONBOARDING_STATUS],
    queryFn: getStripeOnboardingStatus,
    enabled: options?.enabled ?? true
  })
}

export const useStripeOnboardingLink = () => {
  return useMutation<string, Error>({
    mutationFn: getStripeOnboardingLink
  })
}

export const useStripeLoginLink = () => {
  return useMutation<string, Error>({
    mutationFn: getStripeLoginLink
  })
}

export const useStripeCurrentBalance = (options?: { enabled?: boolean }) => {
  return useQuery<StripeCurrentBalanceResponse, Error>({
    queryKey: [REACT_QUERY_KEYS.STRIPE_CURRENT_BALANCE],
    queryFn: getStripeCurrentBalance,
    enabled: options?.enabled ?? true
  })
}
