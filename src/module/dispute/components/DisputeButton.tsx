import { useEffect, useState } from 'react'
import { AlertCircle, Clock } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'

import {
  calculateRemainingTime,
  formatRemainingTime,
  getDisputeWindowDeadline,
  isWithinDisputeWindow
} from '../utils'

const { disputes } = strings

interface DisputeButtonProps {
  bookingId: string
  updatedAt: string
  onOpenDispute: (bookingId: string) => void
  className?: string
}

export const DisputeButton = ({
  bookingId,
  updatedAt,
  onOpenDispute,
  className
}: DisputeButtonProps) => {
  const [remainingTime, setRemainingTime] = useState<string>('')
  const [isExpired, setIsExpired] = useState(false)

  const isEligible = isWithinDisputeWindow(updatedAt)
  const disputeDeadline = getDisputeWindowDeadline(updatedAt)

  useEffect(() => {
    if (!isEligible) {
      setRemainingTime('')
      setIsExpired(true)
      return
    }

    const updateTimer = () => {
      const remaining = calculateRemainingTime(disputeDeadline)

      // If remaining is null, the deadline has passed
      if (!remaining) {
        setIsExpired(true)
        setRemainingTime('')
        return
      }

      setIsExpired(false)
      const formatted = formatRemainingTime(remaining)
      setRemainingTime(formatted)
    }

    updateTimer()
    const interval = setInterval(updateTimer, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [isEligible, disputeDeadline])

  // Hide button if not eligible or expired
  if (!isEligible || isExpired) {
    return null
  }

  return (
    <div className="flex w-full items-center justify-between gap-2">
      {remainingTime && (
        <Typography variant="extraSmall" className="text-left text-party-gray">
          {disputes.tooltip.timeRemaining}: {remainingTime}
        </Typography>
      )}
      <Button
        size="sm"
        variant="outline"
        onClick={() => onOpenDispute(bookingId)}
        className={className}
        icon={
          remainingTime ? (
            <Clock className="size-4" />
          ) : (
            <AlertCircle className="size-4" />
          )
        }
      >
        {disputes.actions.openDispute}
      </Button>
    </div>
  )
}
