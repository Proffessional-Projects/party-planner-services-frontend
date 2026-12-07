import React, { useEffect, useState } from 'react'
import { AlertTriangle, Check, Info } from 'lucide-react'

import { InputField } from '@/components/fields/InputField'
import { type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { MODAL_STATE } from '@/module/common/constants/common'

import Typography from '../Typography'

import Modal from '.'

type ConfirmationModalProps = {
  isOpen: boolean
  onClose: () => void
  primaryBtnAction?: (reason?: string) => void
  secondaryBtnAction?: () => void
  label?: string
  description?: string
  loading?: boolean
  state?: MODAL_STATE
  secondaryBtnLabel?: string
  primaryBtnLabel?: string

  // 🔽 Optional textarea support
  reasonKey?: string
  reasonLabel?: string
  reasonPlaceholder?: string
}

type ConfirmationModalStateConfig = {
  icon?: React.ComponentType<{ className?: string }>
  iconBg?: string
  iconBorder?: string
  confirmVariant: ButtonProps['variant']
  buttonClassName?: string
}

export const getConfirmationModalStateConfig = (
  state: MODAL_STATE
): ConfirmationModalStateConfig => {
  switch (state) {
    case MODAL_STATE.SUCCESS:
      return {
        icon: Check,
        iconBg: 'bg-green-500',
        iconBorder: 'border-green-200',
        confirmVariant: 'default',
        buttonClassName: 'bg-green-500 hover:bg-green-600 text-white'
      }

    case MODAL_STATE.WARNING:
      return {
        icon: AlertTriangle,
        iconBg: 'bg-red-500',
        iconBorder: 'border-red-200',
        confirmVariant: 'destructive',
        buttonClassName: 'bg-red-500 hover:bg-red-600 text-white'
      }

    case MODAL_STATE.INFO:
      return {
        icon: Info,
        iconBg: 'bg-blue-500',
        iconBorder: 'border-blue-200',
        confirmVariant: 'default',
        buttonClassName: 'bg-blue-500 hover:bg-blue-600 text-white'
      }

    default:
      return {
        confirmVariant: 'default'
      }
  }
}

const ConfirmationModal = ({
  isOpen,
  onClose,
  primaryBtnAction,
  secondaryBtnAction,
  loading = false,
  label,
  description,
  secondaryBtnLabel,
  primaryBtnLabel,
  state = MODAL_STATE.DEFAULT,
  reasonKey,
  reasonLabel,
  reasonPlaceholder
}: ConfirmationModalProps) => {
  const config = getConfirmationModalStateConfig(state)
  const IconComponent = config.icon

  const [reason, setReason] = useState('')

  const handleClose = (open: boolean) => {
    if (loading) return
    if (!open) {
      setReason('')
      onClose()
    }
  }

  // Reset reason when modal closes
  useEffect(() => {
    if (!isOpen) {
      setReason('')
    }
  }, [isOpen])

  const handlePrimaryAction = () => {
    if (reasonKey) {
      primaryBtnAction?.(reason)
    } else {
      primaryBtnAction?.()
    }
  }

  return (
    <Modal
      open={isOpen}
      handleCloseModal={handleClose}
      primaryButtonClassName={config.buttonClassName}
      primaryBtnLabel={primaryBtnLabel}
      primaryBtnAction={handlePrimaryAction}
      secondaryBtnLabel={secondaryBtnLabel}
      secondaryBtnAction={secondaryBtnAction}
      isLoading={loading}
    >
      <div className="bg-white px-2 text-center">
        {IconComponent && (
          <div className="mb-2 flex justify-center">
            <div
              className={cn(
                'mx-0 flex size-20 items-center justify-center rounded-full border-8',
                config.iconBorder,
                config.iconBg
              )}
            >
              <IconComponent className="size-5 text-white" />
            </div>
          </div>
        )}

        {label && (
          <Typography variant="title" className="font-semibold">
            {label}
          </Typography>
        )}

        {description && (
          <Typography className="mt-2 text-sm">{description}</Typography>
        )}

        {/* Optional textarea */}
        {reasonKey && (
          <div className="mt-4 text-left">
            <InputField
              name={reasonKey}
              label={reasonLabel}
              placeholder={reasonPlaceholder}
              multiline
              value={reason}
              onChange={(
                e:
                  | React.ChangeEvent<HTMLInputElement>
                  | React.ChangeEvent<HTMLTextAreaElement>
              ) => setReason(e.target.value)}
              inputClassName="min-h-24"
            />
          </div>
        )}
      </div>
    </Modal>
  )
}

export default ConfirmationModal
