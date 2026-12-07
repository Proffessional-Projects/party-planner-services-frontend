export interface StripeOnboardingLinkApiResponse {
  data: {
    onboardingLink: string
  }
  status: number
  message: string
}

export interface StripeOnboardingStatusResponse {
  onBoardingComplete: boolean
  transfersStatus?: string
  transfersActive?: boolean
  transfersPending?: boolean
}

export interface StripeOnboardingStatusApiResponse {
  data: StripeOnboardingStatusResponse
  status: number
  message: string
}

export interface StripeLoginLinkApiResponse {
  data: {
    loginLink: string
  }
  status: number
  message: string
}

export interface StripeBalanceEntry {
  amount: number
  currency: string
  source_types: {
    card: number
  }
}

export interface StripeCurrentBalanceResponse {
  available: StripeBalanceEntry[]
  pending: StripeBalanceEntry[]
}

export interface StripeCurrentBalanceApiResponse {
  data: StripeCurrentBalanceResponse
  status: number
  message: string
}
