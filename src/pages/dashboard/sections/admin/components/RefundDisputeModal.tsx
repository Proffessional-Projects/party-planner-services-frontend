import { useEffect, useState } from 'react'

import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import { InputField } from '@/components/fields/InputField'
import { RadioGroupField } from '@/components/fields/RadioGroupField'
import strings from '@/locales/en.json'
import {
  REFUND_CHOICE,
  REFUND_CHOICE_OPTIONS
} from '@/module/dispute/constants'
import type { Dispute, RefundDisputePayload } from '@/module/dispute/types'
import { computeRefundAmounts, formatUsd } from '@/module/dispute/utils'

const { disputes } = strings

interface RefundDisputeModalProps {
  open: boolean
  onClose: () => void
  dispute: Dispute | null
  isLoading: boolean
  onConfirm: (payload: RefundDisputePayload) => void
}

const RefundDisputeModal = ({
  open,
  onClose,
  dispute,
  isLoading,
  onConfirm
}: RefundDisputeModalProps) => {
  const [choice, setChoice] = useState<REFUND_CHOICE>(REFUND_CHOICE.FULL)
  const [adminNotes, setAdminNotes] = useState('')
  const [manualPartialAmount, setManualPartialAmount] = useState('')

  useEffect(() => {
    if (!open) {
      setChoice(REFUND_CHOICE.FULL)
      setAdminNotes('')
      setManualPartialAmount('')
    }
  }, [open])

  const bookingPrice = dispute?.bookingId?.price ?? 0
  const amounts = computeRefundAmounts(bookingPrice)

  const parsedPartialAmount = parseFloat(manualPartialAmount) || 0
  const maxRefundAmount = amounts.fullRefundAmount
  const exceedsMaxRefund =
    manualPartialAmount.trim() !== '' && parsedPartialAmount > maxRefundAmount
  const isPartialAmountValid =
    parsedPartialAmount > 0 && parsedPartialAmount <= maxRefundAmount

  const selectedRefundAmount =
    choice === REFUND_CHOICE.PARTIAL
      ? parsedPartialAmount
      : amounts.fullRefundAmount

  const isDisabled =
    !dispute ||
    amounts.maxRefundableCents <= 0 ||
    (choice === REFUND_CHOICE.PARTIAL && !isPartialAmountValid)

  const handlePrimary = () => {
    if (!dispute) return

    onConfirm({
      refundAmount: selectedRefundAmount,
      resolution:
        choice === REFUND_CHOICE.PARTIAL
          ? disputes.refundModal.resolutionPartial
          : disputes.refundModal.resolutionFull,
      adminNotes: adminNotes.trim() || undefined
    })
  }

  return (
    <Modal
      open={open}
      handleCloseModal={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
      title={disputes.refundModal.title}
      description={disputes.refundModal.description}
      primaryBtnLabel={disputes.refundModal.confirmButton}
      primaryBtnAction={handlePrimary}
      primaryBtnDisabled={isDisabled || isLoading}
      secondaryBtnLabel={disputes.refundModal.cancelButton}
      secondaryBtnAction={onClose}
      secondaryBtnDisabled={isLoading}
      isLoading={isLoading}
      contentClassName="max-w-xl"
    >
      <div className="mt-4 space-y-5">
        {/* Refund Type */}
        <RadioGroupField
          name="refundChoice"
          label={disputes.refundModal.refundTypeLabel}
          value={choice}
          onChange={(v) => setChoice(v as REFUND_CHOICE)}
          options={REFUND_CHOICE_OPTIONS(amounts)}
          labelClassName="font-semibold text-party-charcoal"
        />

        {choice === REFUND_CHOICE.PARTIAL && (
          <div className="space-y-1">
            <InputField
              name="partialRefundAmount"
              type="number"
              step={0.01}
              min={0}
              max={maxRefundAmount}
              label={disputes.refundModal.partialAmountLabel}
              placeholder={disputes.refundModal.partialAmountPlaceholder}
              value={manualPartialAmount}
              onChange={(e) => setManualPartialAmount(e.target.value)}
              inputClassName={
                exceedsMaxRefund
                  ? 'border-red-500 focus:border-red-500'
                  : undefined
              }
            />
            {exceedsMaxRefund && (
              <Typography variant="extraSmall" className="text-red-500">
                {disputes.refundModal.partialAmountMaxError.replace(
                  '{{max}}',
                  formatUsd(maxRefundAmount)
                )}
              </Typography>
            )}
          </div>
        )}

        {/* Amount Breakdown */}
        <div className="rounded-lg bg-muted p-4">
          <Typography className="text-sm font-semibold text-party-charcoal">
            {disputes.refundModal.amountBreakdownTitle}
          </Typography>

          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <Typography variant="extraSmall" className="text-party-gray">
                {disputes.refundModal.bookingTotalLabel}
              </Typography>
              <Typography
                variant="extraSmall"
                className="font-medium text-party-charcoal"
              >
                {formatUsd(bookingPrice)}
              </Typography>
            </div>

            <div className="flex items-center justify-between gap-4">
              <Typography variant="extraSmall" className="text-party-gray">
                {disputes.refundModal.estimatedFeesLabel}
              </Typography>
              <Typography
                variant="extraSmall"
                className="font-medium text-party-charcoal"
              >
                {formatUsd(amounts.platformFeeAmountCents / 100)}
              </Typography>
            </div>

            <div className="h-px bg-border" />

            <div className="flex items-center justify-between gap-4">
              <Typography variant="extraSmall" className="text-party-gray">
                {choice === REFUND_CHOICE.PARTIAL
                  ? disputes.refundModal.partialRefundLabel
                  : disputes.refundModal.maxRefundLabel}
              </Typography>
              <Typography
                variant="extraSmall"
                className="font-semibold text-party-charcoal"
              >
                {formatUsd(selectedRefundAmount)}
              </Typography>
            </div>
          </div>
        </div>

        {/* Admin Notes */}
        <InputField
          name="refundAdminNotes"
          label={disputes.refundModal.adminNotesLabel}
          placeholder={disputes.refundModal.adminNotesPlaceholder}
          multiline
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          inputClassName="min-h-24"
        />
      </div>
    </Modal>
  )
}

export default RefundDisputeModal
