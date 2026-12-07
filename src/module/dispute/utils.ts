import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'

import { StatusBadgeVariant } from '../common/constants/common'

import {
  DISPUTE_STATUS,
  DISPUTE_WINDOW_HOURS,
  PLATFORM_FEE_RATE,
  STRIPE_FIXED_FEE_CENTS,
  STRIPE_RATE
} from './constants'
import type { EligibilityRemainingTime } from './types'

dayjs.extend(duration)

export const calculateRemainingTime = (
  deadline: string
): EligibilityRemainingTime | null => {
  const now = dayjs()
  const deadlineDate = dayjs(deadline)

  if (deadlineDate.isBefore(now)) {
    return null
  }

  const diff = deadlineDate.diff(now)
  const durationObj = dayjs.duration(diff)

  return {
    hours: durationObj.hours() + durationObj.days() * 24,
    minutes: durationObj.minutes(),
    totalMs: diff
  }
}

export const isWithinDisputeWindow = (updatedAt: string): boolean => {
  const now = dayjs()
  const updatedDate = dayjs(updatedAt)
  const hoursSinceUpdate = now.diff(updatedDate, 'hour')

  return hoursSinceUpdate < DISPUTE_WINDOW_HOURS
}

export const getDisputeWindowDeadline = (updatedAt: string): string => {
  return dayjs(updatedAt).add(DISPUTE_WINDOW_HOURS, 'hour').toISOString()
}

export const formatRemainingTime = (
  remainingTime: EligibilityRemainingTime | null
): string => {
  if (!remainingTime) {
    return 'Expired'
  }

  const { hours, minutes } = remainingTime

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  return `${minutes}m`
}

export const getDisputeStatusBadgeVariant = (
  status: string
): StatusBadgeVariant => {
  switch (status) {
    case DISPUTE_STATUS.OPEN:
      return StatusBadgeVariant.Amber
    case DISPUTE_STATUS.UNDER_REVIEW:
      return StatusBadgeVariant.Amber
    case DISPUTE_STATUS.RESOLVED:
      return StatusBadgeVariant.Emerald
    case DISPUTE_STATUS.REFUNDED:
      return StatusBadgeVariant.Red
    case DISPUTE_STATUS.CLOSED:
      return StatusBadgeVariant.Blue
    default:
      return StatusBadgeVariant.Blue
  }
}

export const formatUsd = (amount: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)

export const computeRefundAmounts = (bookingPrice: number) => {
  const totalAmountCents = Math.round(bookingPrice * 100)

  const platformFeeAmountCents =
    Math.round(totalAmountCents * PLATFORM_FEE_RATE) +
    STRIPE_FIXED_FEE_CENTS +
    Math.round(totalAmountCents * STRIPE_RATE)

  const maxRefundableCents = Math.max(
    0,
    totalAmountCents - platformFeeAmountCents
  )

  return {
    totalAmountCents,
    platformFeeAmountCents,
    maxRefundableCents,
    fullRefundAmount: maxRefundableCents / 100,
    partialRefundAmount: Math.round(maxRefundableCents * 0.5) / 100
  }
}
