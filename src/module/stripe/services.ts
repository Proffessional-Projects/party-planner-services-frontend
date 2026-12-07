import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  StripeCurrentBalanceApiResponse,
  StripeCurrentBalanceResponse,
  StripeLoginLinkApiResponse,
  StripeOnboardingLinkApiResponse,
  StripeOnboardingStatusApiResponse,
  StripeOnboardingStatusResponse
} from './types'

export const getStripeOnboardingLink = async (): Promise<string> => {
  const response = await axiosInstance.get<StripeOnboardingLinkApiResponse>(
    ENDPOINTS.STRIPE_ONBOARDING
  )

  return response.data.data.onboardingLink
}

export const getStripeOnboardingStatus =
  async (): Promise<StripeOnboardingStatusResponse> => {
    const response = await axiosInstance.get<StripeOnboardingStatusApiResponse>(
      ENDPOINTS.STRIPE_ONBOARDING_STATUS
    )

    return response.data.data
  }

export const getStripeLoginLink = async (): Promise<string> => {
  const response = await axiosInstance.get<StripeLoginLinkApiResponse>(
    ENDPOINTS.STRIPE_LOGIN_LINK
  )

  return response.data.data.loginLink
}

export const getStripeCurrentBalance =
  async (): Promise<StripeCurrentBalanceResponse> => {
    const response = await axiosInstance.get<StripeCurrentBalanceApiResponse>(
      ENDPOINTS.STRIPE_CURRENT_BALANCE
    )

    return response.data.data
  }
