import React from 'react'
import { Loader2 } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import {
  useStripeCurrentBalance,
  useStripeLoginLink,
  useStripeOnboardingLink,
  useStripeOnboardingStatus
} from '@/module/stripe/hooks'

const { settings } = strings

const StripeSettingsCard: React.FC = () => {
  const {
    data: onboardingStatus,
    isLoading: isStatusLoading,
    isError: isStatusError
  } = useStripeOnboardingStatus({ enabled: true })

  const {
    data: balanceData,
    isLoading: isBalanceLoading,
    isError: isBalanceError
  } = useStripeCurrentBalance({
    enabled: onboardingStatus?.onBoardingComplete === true
  })

  const { mutateAsync: fetchOnboardingLink, isPending: isOnboardingPending } =
    useStripeOnboardingLink()
  const { mutateAsync: fetchLoginLink, isPending: isLoginPending } =
    useStripeLoginLink()

  const handleStripeAction = async () => {
    if (onboardingStatus?.onBoardingComplete) {
      const loginLink = await fetchLoginLink()
      if (loginLink) window.open(loginLink, '_blank')
      return
    }

    const onboardingLink = await fetchOnboardingLink()
    if (onboardingLink) window.location.href = onboardingLink
  }

  const isConnected = onboardingStatus?.onBoardingComplete === true
  const isActionLoading = isOnboardingPending || isLoginPending

  const stripeCtaLabel = isConnected
    ? settings.stripe.cta.connected
    : settings.stripe.cta.onboarding

  let stripeStatusLabel = settings.stripe.status.default
  if (isStatusError) {
    stripeStatusLabel = settings.stripe.status.error
  } else if (isStatusLoading) {
    stripeStatusLabel = settings.stripe.status.loading
  } else if (isConnected) {
    stripeStatusLabel = settings.stripe.status.connected
  }

  const formatBalance = (amount?: number, currency?: string) => {
    if (amount === undefined || currency === undefined) return '—'

    return `${amount.toFixed(2)} ${currency.toUpperCase()}`
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-3">
          <Typography className="text-lg font-semibold text-party-charcoal">
            {settings.stripe.title}
          </Typography>
          <Typography className="text-sm text-party-gray">
            {settings.stripe.subtitle}
          </Typography>
        </div>

        <div
          className={cn(
            'rounded-xl border p-4',
            isConnected
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-amber-200 bg-amber-50/70'
          )}
        >
          <Typography className="flex items-center gap-2 text-sm font-medium text-party-charcoal">
            {isStatusLoading ? (
              <Loader2 className="size-4 animate-spin text-party-charcoal" />
            ) : null}
            {stripeStatusLabel}
          </Typography>
        </div>

        {isConnected ? (
          <div className="mt-2 rounded-xl border border-gray-100 bg-gray-50/60 p-4">
            <div className="flex items-center justify-between">
              <Typography className="text-sm font-semibold text-party-charcoal">
                {settings.stripe.balanceTitle}
              </Typography>
              {isBalanceLoading ? (
                <Loader2 className="size-4 animate-spin text-party-charcoal" />
              ) : null}
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-emerald-100 bg-white px-3 py-2 shadow-sm">
                <Typography className="font-bold text-emerald-700">
                  {settings.stripe.availableLabel}
                </Typography>
                {isBalanceError ? (
                  <Typography className="text-xs text-destructive">
                    {settings.stripe.balanceError}
                  </Typography>
                ) : (
                  <Typography className="text-base font-semibold text-party-charcoal">
                    {formatBalance(
                      balanceData?.available?.[0]?.amount,
                      balanceData?.available?.[0]?.currency
                    )}
                  </Typography>
                )}
              </div>
              <div className="rounded-lg border border-amber-100 bg-white px-3 py-2 shadow-sm">
                <Typography className="font-bold text-amber-700">
                  {settings.stripe.pendingLabel}
                </Typography>
                {isBalanceError ? (
                  <Typography className="text-xs text-destructive">
                    {settings.stripe.balanceError}
                  </Typography>
                ) : (
                  <Typography className="text-base font-semibold text-party-charcoal">
                    {formatBalance(
                      balanceData?.pending?.[0]?.amount,
                      balanceData?.pending?.[0]?.currency
                    )}
                  </Typography>
                )}
              </div>
            </div>
          </div>
        ) : null}

        <Button
          className="mt-4 w-full"
          variant={isConnected ? 'outline' : 'gradient'}
          onClick={handleStripeAction}
          isLoading={isActionLoading}
          disabled={isActionLoading}
        >
          {stripeCtaLabel}
        </Button>
      </div>
    </div>
  )
}

export default StripeSettingsCard
