import { useEffect, useMemo, useState } from 'react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import DayAvailabilityField from '@/module/availability/components/DayAvailabilityField'
import {
  buildDefaultAvailability,
  DEFAULT_SLOT,
  WEEK_DAYS
} from '@/module/availability/constants'
import {
  useToggleAvailability,
  useUpdateAvailabilityTimeSlots,
  useWeeklyAvailability
} from '@/module/availability/hooks'
import type {
  DayAvailability,
  WeeklyAvailabilityPayload
} from '@/module/availability/types'
import {
  buildTimeSlotsPayloadFromAvailability,
  mapApiToWeeklyAvailability
} from '@/module/availability/utils'

interface WeeklyAvailabilityFormProps {
  initialIsAcceptingBookings?: boolean
  initialAvailability?: DayAvailability[]
  onSubmit?: (payload: WeeklyAvailabilityPayload) => void
  className?: string
}

const { availability: availabilityStrings } = strings

export const WeeklyAvailabilityForm = ({
  initialIsAcceptingBookings = true,
  initialAvailability,
  onSubmit,
  className
}: WeeklyAvailabilityFormProps) => {
  const { data, isLoading } = useWeeklyAvailability()
  const { mutate: toggleAvailabilityMutate, isPending: isToggling } =
    useToggleAvailability()
  const { mutateAsync: updateAvailabilityTimeSlots, isPending: isSaving } =
    useUpdateAvailabilityTimeSlots()

  const initialState: WeeklyAvailabilityPayload = useMemo(
    () =>
      data
        ? mapApiToWeeklyAvailability(data)
        : {
            isAcceptingBookings: false,
            availability: buildDefaultAvailability()
          },
    [data]
  )

  const [isAcceptingBookings, setIsAcceptingBookings] = useState(
    initialAvailability
      ? initialIsAcceptingBookings
      : initialState.isAcceptingBookings
  )
  const [availability, setAvailability] = useState<DayAvailability[]>(
    initialAvailability ??
      initialState.availability ??
      buildDefaultAvailability()
  )

  const initialTimeSlotsPayload = useMemo(
    () => buildTimeSlotsPayloadFromAvailability(initialState.availability),
    [initialState]
  )

  const hasTimeSlotChanges = useMemo(() => {
    const currentPayload = buildTimeSlotsPayloadFromAvailability(availability)

    return (
      JSON.stringify(currentPayload) !== JSON.stringify(initialTimeSlotsPayload)
    )
  }, [availability, initialTimeSlotsPayload])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    const payload = buildTimeSlotsPayloadFromAvailability(availability)

    await updateAvailabilityTimeSlots(payload)

    if (onSubmit) {
      onSubmit({ isAcceptingBookings, availability })
    }
  }

  const handleToggleAvailability = () => {
    if (isLoading || isToggling) {
      return
    }

    const nextIsAcceptingBookings = !isAcceptingBookings

    setIsAcceptingBookings(nextIsAcceptingBookings)

    toggleAvailabilityMutate(
      { isAvailable: nextIsAcceptingBookings },
      {
        onError: () => {
          setIsAcceptingBookings((previous) => !previous)
        }
      }
    )
  }

  useEffect(() => {
    if (!initialAvailability && initialState) {
      setIsAcceptingBookings(initialState.isAcceptingBookings)
      setAvailability(initialState.availability)
    }
  }, [initialAvailability, initialState])

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'space-y-6 rounded-xl border border-gray-100 bg-white p-4 shadow-sm',
        className
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <Typography
            variant="title"
            className="text-base font-semibold text-party-charcoal md:text-lg"
          >
            {availabilityStrings.statusTitle}
          </Typography>
          <Typography className="text-xs text-party-gray md:text-sm">
            {availabilityStrings.statusSubtitle}
          </Typography>
        </div>

        <button
          type="button"
          onClick={handleToggleAvailability}
          disabled={isLoading || isToggling}
          className={cn(
            'relative inline-flex h-5 w-11 items-center rounded-full border transition-colors md:h-7 md:w-12',
            isAcceptingBookings
              ? 'border-party-charcoal bg-party-charcoal'
              : 'border-gray-300 bg-gray-200',
            (isLoading || isToggling) && 'cursor-not-allowed opacity-60'
          )}
        >
          <span
            className={cn(
              'inline-block size-3.5 transform rounded-full bg-white shadow transition-transform md:size-5',
              isAcceptingBookings
                ? 'translate-x-5 md:translate-x-6'
                : 'translate-x-1'
            )}
          />
        </button>
      </div>

      <Typography className="text-xs text-party-gray md:text-sm">
        {availabilityStrings.hint}
      </Typography>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {WEEK_DAYS.map((day) => {
          const dayConfig: DayAvailability = availability.find(
            (item) => item.day === day.key
          ) ?? {
            day: day.key,
            slots: [DEFAULT_SLOT]
          }

          return (
            <DayAvailabilityField
              key={day.key}
              dayKey={day.key}
              label={day.label}
              value={dayConfig}
              isLoading={!initialAvailability && isLoading}
              onChange={(next) =>
                setAvailability((prev) =>
                  prev.map((item) => (item.day === day.key ? next : item))
                )
              }
            />
          )
        })}
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          className="px-6"
          isLoading={isSaving}
          disabled={isSaving || !hasTimeSlotChanges}
        >
          {availabilityStrings.saveChanges}
        </Button>
      </div>
    </form>
  )
}

export default WeeklyAvailabilityForm
