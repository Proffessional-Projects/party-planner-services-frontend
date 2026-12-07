import type { JSX, ReactNode } from 'react'
import { X } from 'lucide-react'

import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { usePreventScrollWhenPacVisible } from '@/module/common/utils/googleMapsScrollPrevention'

import { Button } from '../../ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '../../ui/dialog'

const { common } = strings

export interface ModalProps {
  open: boolean
  handleCloseModal: (open: boolean) => void
  title?: string
  children?: JSX.Element
  headerContent?: ReactNode
  titleClassName?: string
  primaryBtnLabel?: string
  primaryBtnAction?: () => void
  primaryBtnDisabled?: boolean
  secondaryBtnLabel?: string
  secondaryBtnAction?: () => void
  secondaryBtnDisabled?: boolean
  secondaryButtonLoading?: boolean
  contentClassName?: string
  isLoading?: boolean
  description?: string
  descriptionClassName?: string
  buttonClassName?: string
  primaryButtonClassName?: string
  footerClassName?: string
  secondaryButtonClassName?: string
  isDismissible?: boolean
  disableOutsideClick?: boolean
}
const Modal = ({
  open,
  handleCloseModal,
  title,
  headerContent,
  children,
  titleClassName,
  primaryBtnLabel,
  primaryBtnAction,
  primaryBtnDisabled,
  secondaryBtnLabel,
  secondaryBtnAction,
  contentClassName,
  secondaryBtnDisabled,
  isLoading = false,
  description,
  primaryButtonClassName,
  buttonClassName,
  descriptionClassName,
  secondaryButtonLoading = false,
  footerClassName,
  secondaryButtonClassName,
  isDismissible = true,
  disableOutsideClick = false
}: ModalProps) => {
  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (!isDismissible && !nextOpen) {
      return
    }

    handleCloseModal(nextOpen)
  }

  const handleSuccessButton = () => {
    if (primaryBtnAction) {
      primaryBtnAction()
    } else {
      handleCloseModal(false)
    }
  }

  // Prevent modal scroll when Google Places dropdown is visible (only when modal is open)
  usePreventScrollWhenPacVisible(open, undefined)

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent
        hideCloseIcon
        disableOutsideClick={disableOutsideClick}
        className={cn(
          'w-11/12 gap-0 rounded-xl p-4 focus:outline-none md:p-6',
          contentClassName
        )}
      >
        {isDismissible && (
          <div className="absolute right-2 top-2 z-10 flex justify-end">
            <DialogClose asChild>
              <button
                type="button"
                className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Close"
              >
                <X className="size-4" />
                <span className="sr-only">Close</span>
              </button>
            </DialogClose>
          </div>
        )}
        {headerContent && <div className="mt-5">{headerContent}</div>}
        <DialogHeader>
          <DialogTitle
            className={cn(
              '3xl:text-2xl text-start text-base font-semibold md:text-xl',
              { hidden: !title },
              titleClassName
            )}
          >
            {title || 'common.modal'}
          </DialogTitle>
        </DialogHeader>
        {description ? (
          <DialogDescription
            className={cn(
              '3xl:text-base leading-5 text-muted-foreground opacity-70 md:text-sm',
              descriptionClassName
            )}
          >
            {description}
          </DialogDescription>
        ) : null}
        {children ? children : null}
        {primaryBtnLabel ? (
          <DialogFooter>
            <div
              className={cn(
                'mt-3 grid w-full grid-cols-1 gap-3 sm:grid-cols-2',
                footerClassName
              )}
            >
              {secondaryBtnAction ? (
                <Button
                  variant="outline"
                  className={cn(
                    '3xl:px-5 w-full !ring-offset-transparent focus-visible:ring-0 disabled:opacity-70',
                    buttonClassName,
                    secondaryButtonClassName
                  )}
                  onClick={secondaryBtnAction}
                  disabled={secondaryBtnDisabled || isLoading}
                  isLoading={secondaryButtonLoading}
                >
                  {secondaryBtnLabel || common.cancel}
                </Button>
              ) : (
                <DialogClose asChild>
                  <Button
                    variant="outline"
                    disabled={isLoading || secondaryBtnDisabled}
                    className={cn('3xl:px-5 w-full', secondaryButtonClassName)}
                  >
                    {secondaryBtnLabel || common.cancel}
                  </Button>
                </DialogClose>
              )}
              <Button
                variant="default"
                isLoading={isLoading}
                onClick={handleSuccessButton}
                className={cn(
                  '3xl:px-5 w-full disabled:opacity-70',
                  primaryButtonClassName,
                  buttonClassName
                )}
                disabled={primaryBtnDisabled || isLoading}
              >
                {primaryBtnLabel || 'common.confirm'}
              </Button>
            </div>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export default Modal
