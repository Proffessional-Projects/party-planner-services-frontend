import { useMemo, useState } from 'react'
import { PlusIcon, X } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { TIME_OPTIONS } from '@/module/availability/constants'
import type {
  DayAvailability,
  TimeSlot,
  WeekdayKey
} from '@/module/availability/types'

import { hasOverlap, isValidTimeSlot } from '../utils'

interface DayAvailabilityFieldProps {
  dayKey: WeekdayKey
  label: string
  value: DayAvailability
  onChange: (next: DayAvailability) => void
  isLoading?: boolean
}

const { availability: availabilityStrings, common } = strings

export const DayAvailabilityField = ({
  dayKey,
  label,
  value,
  onChange,
  isLoading
}: DayAvailabilityFieldProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [draftSlot, setDraftSlot] = useState<TimeSlot>({ start: '', end: '' })
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const usedStarts = useMemo(
    () => new Set(value.slots.map((slot) => slot.start)),
    [value.slots]
  )
  const usedEnds = useMemo(
    () => new Set(value.slots.map((slot) => slot.end)),
    [value.slots]
  )

  const availableStarts = useMemo(
    () => TIME_OPTIONS.filter((time) => !usedStarts.has(time)),
    [usedStarts]
  )
  const availableEnds = useMemo(
    () => TIME_OPTIONS.filter((time) => !usedEnds.has(time)),
    [usedEnds]
  )

  const isAddHoursDisabled =
    isEditing || availableStarts.length === 0 || availableEnds.length === 0

  const handleRemoveSlot = (index: number) => {
    const nextSlots = value.slots.filter((_, slotIndex) => slotIndex !== index)
    onChange({ ...value, slots: nextSlots })
  }

  const handleStartChange = (time: string) => {
    setErrorMessage(null)
    setDraftSlot((prev) => ({ ...prev, start: time }))
  }

  const handleEndChange = (time: string) => {
    setErrorMessage(null)
    setDraftSlot((prev) => ({ ...prev, end: time }))
  }

  const handleAddDraftSlot = () => {
    const nextSlot = {
      start: draftSlot.start || availableStarts[0] || '',
      end: draftSlot.end || availableEnds[0] || ''
    }

    if (!nextSlot.start || !nextSlot.end) {
      setErrorMessage(availabilityStrings.missingTimeError)
      return
    }

    if (!isValidTimeSlot(nextSlot)) {
      setErrorMessage(availabilityStrings.invalidRangeError)
      return
    }

    if (hasOverlap(value.slots, nextSlot)) {
      setErrorMessage(availabilityStrings.overlapError)
      return
    }

    onChange({ ...value, slots: [...value.slots, nextSlot] })
    setDraftSlot({ start: '', end: '' })
    setErrorMessage(null)
    setIsEditing(false)
  }

  const handleCancelDraft = () => {
    setDraftSlot({ start: '', end: '' })
    setErrorMessage(null)
    setIsEditing(false)
  }

  const isNotAvailable = value.slots.length === 0
  const itemsForState: TimeSlot[] = isNotAvailable
    ? [{ start: '', end: '' }]
    : value.slots

  return (
    <div className="flex max-h-full min-h-36 flex-col rounded-xl border border-gray-100 bg-muted/40 p-3">
      <div className="flex flex-1 flex-col gap-3">
        <Typography className="text-sm font-semibold text-party-charcoal">
          {label}
        </Typography>

        <AsyncListState<TimeSlot>
          isLoading={Boolean(isLoading)}
          items={itemsForState}
          emptyHeading={undefined}
          loader={
            <div className="space-y-2">
              <div className="h-3 w-1/2 animate-pulse rounded-full bg-gray-200" />
              <div className="h-3 w-1/3 animate-pulse rounded-full bg-gray-100" />
            </div>
          }
        >
          {(slots) =>
            isNotAvailable ? (
              <Typography className="text-xs text-party-gray md:text-sm">
                {availabilityStrings.notAvailable}
              </Typography>
            ) : (
              <div className="space-y-2">
                {slots.map((slot, index) => (
                  <div
                    key={`${dayKey}-${slot.start}-${slot.end}-${index}`}
                    className="flex items-center justify-between rounded-lg bg-party-charcoal/10 px-3 py-2 text-xs md:text-sm"
                  >
                    <span>
                      {slot.start} – {slot.end}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(index)}
                      className="text-party-gray hover:text-party-charcoal"
                      aria-label="Remove time range"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            )
          }
        </AsyncListState>
      </div>

      {isEditing && (
        <div className="mt-2 space-y-2">
          <div className="flex items-center gap-2">
            <Dropdown
              variant="select"
              name={`${dayKey}-start`}
              options={availableStarts}
              value={draftSlot.start}
              onChange={(nextValue) => handleStartChange(String(nextValue))}
              placeholder={availabilityStrings.startLabel}
              triggerClassName="h-10 w-full rounded-xl border border-gray-300 bg-white px-3 text-xs md:text-sm text-left"
            />

            <Dropdown
              variant="select"
              name={`${dayKey}-end`}
              options={availableEnds}
              value={draftSlot.end}
              onChange={(nextValue) => handleEndChange(String(nextValue))}
              placeholder={availabilityStrings.endLabel}
              triggerClassName="h-10 w-full rounded-xl border border-gray-300 bg-white px-3 text-xs md:text-sm text-left"
            />
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              className="w-full"
              onClick={handleAddDraftSlot}
              disabled={!draftSlot.start || !draftSlot.end}
            >
              {availabilityStrings.add}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="w-full"
              onClick={handleCancelDraft}
            >
              {common.cancel}
            </Button>
          </div>

          {errorMessage && (
            <Typography variant="extraSmall" className="text-destructive">
              {errorMessage}
            </Typography>
          )}
        </div>
      )}

      {!isEditing && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1 w-full justify-center"
          icon={<PlusIcon className="size-4" />}
          onClick={() => {
            setErrorMessage(null)
            setIsEditing(true)
          }}
          disabled={isAddHoursDisabled}
        >
          {availabilityStrings.addHours}
        </Button>
      )}
    </div>
  )
}

export default DayAvailabilityField
