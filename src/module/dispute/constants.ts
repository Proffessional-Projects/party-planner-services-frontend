import type { RadioOption } from '@/components/fields/RadioGroupField'
import strings from '@/locales/en.json'

import type { DropdownOption } from '../common/types'

import { computeRefundAmounts, formatUsd } from './utils'

const { common, disputes } = strings

export enum DISPUTE_STATUS {
  OPEN = 'open',
  UNDER_REVIEW = 'under_review',
  RESOLVED = 'resolved',
  REFUNDED = 'refunded',
  CLOSED = 'closed'
}

export enum DISPUTE_SORT {
  NEWEST = 'newest',
  OLDEST = 'oldest',
  STATUS_PRIORITY = 'status_priority'
}

export enum REFUND_CHOICE {
  FULL = 'full',
  PARTIAL = 'partial'
}

export const DISPUTE_STATUS_OPTIONS: DropdownOption[] = [
  { label: disputes.filters.allStatus, value: 'all' },
  { label: disputes.status.open, value: DISPUTE_STATUS.OPEN },
  { label: disputes.status.resolved, value: DISPUTE_STATUS.RESOLVED },
  { label: disputes.status.refunded, value: DISPUTE_STATUS.REFUNDED }
]

export const DISPUTE_SORT_OPTIONS: DropdownOption[] = [
  { label: common.all, value: 'all' },
  { label: disputes.sort.newest, value: DISPUTE_SORT.NEWEST },
  { label: disputes.sort.oldest, value: DISPUTE_SORT.OLDEST }
]

export const REFUND_CHOICE_OPTIONS = (
  amounts: ReturnType<typeof computeRefundAmounts>
): RadioOption[] => [
  {
    value: REFUND_CHOICE.FULL,
    label: disputes.refundModal.fullRefundLabel,
    sublabel: formatUsd(amounts.fullRefundAmount)
  },
  {
    value: REFUND_CHOICE.PARTIAL,
    label: disputes.refundModal.partialRefundLabel,
    sublabel: 'Enter the amount to refund'
  }
]

export const DISPUTE_WINDOW_DAYS = 2
export const DISPUTE_WINDOW_HOURS = DISPUTE_WINDOW_DAYS * 24
// export const DISPUTE_WINDOW_HOURS = 0.1

export const PLATFORM_FEE_RATE = 0.12
export const STRIPE_FIXED_FEE_CENTS = 30
export const STRIPE_RATE = 0.029
