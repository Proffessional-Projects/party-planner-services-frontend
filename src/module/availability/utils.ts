import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

import {
  buildDefaultAvailability,
  buildUnavailableAvailability,
  WEEK_DAYS
} from '@/module/availability/constants'

import type {
  AvailabilityDataApi,
  AvailabilityTimeSlotsByWeekdayApi,
  DayAvailability,
  TimeSlot,
  WeekdayKey,
  WeeklyAvailabilityPayload
} from './types'

export const mapApiToWeeklyAvailability = (
  apiData: AvailabilityDataApi
): WeeklyAvailabilityPayload => {
  const availabilityEntries = Object.entries(apiData.availability ?? {}) as [
    WeekdayKey,
    { timeSlots: { startTime: string; endTime: string }[] }
  ][]

  const hasConfiguredAvailability = availabilityEntries.length > 0

  let availability: DayAvailability[]

  if (!hasConfiguredAvailability && !apiData.isAvailable) {
    availability = buildUnavailableAvailability()
  } else if (hasConfiguredAvailability) {
    availability = availabilityEntries.map(([dayKey, config]) => ({
      day: dayKey,
      slots: config.timeSlots.map((slot) => ({
        start: slot.startTime,
        end: slot.endTime
      }))
    }))
  } else {
    availability = buildDefaultAvailability()
  }

  return {
    isAcceptingBookings: apiData.isAvailable,
    availability
  }
}

export const buildTimeSlotsPayloadFromAvailability = (
  availability: DayAvailability[]
): AvailabilityTimeSlotsByWeekdayApi => {
  const result: AvailabilityTimeSlotsByWeekdayApi = {}

  WEEK_DAYS.forEach((weekday) => {
    const dayAvailability = availability.find(
      (item) => item.day === weekday.key
    ) ?? {
      day: weekday.key,
      slots: []
    }

    result[weekday.key] = {
      timeSlots: dayAvailability.slots.map((slot) => ({
        startTime: slot.start,
        endTime: slot.end
      }))
    }
  })

  return result
}

dayjs.extend(customParseFormat)

export const parseTime = (time: string) =>
  // Accept both "2:00" and "02:00" (and enforce strict parsing).
  dayjs(time, ['H:mm', 'HH:mm'], true)

// Returns true if the time slot is valid (start and end exist, end > start)
export const isValidTimeSlot = (slot: TimeSlot): boolean => {
  if (!slot.start || !slot.end) return false
  return parseTime(slot.end).isAfter(parseTime(slot.start))
}

// Returns true if the candidate slot overlaps with any existing slot
export const hasOverlap = (slots: TimeSlot[], candidate: TimeSlot): boolean => {
  if (!isValidTimeSlot(candidate)) return false

  const candidateStart = parseTime(candidate.start)
  const candidateEnd = parseTime(candidate.end)

  return slots.some((slot) => {
    if (!isValidTimeSlot(slot)) return false
    const slotStart = parseTime(slot.start)
    const slotEnd = parseTime(slot.end)
    return candidateStart.isBefore(slotEnd) && candidateEnd.isAfter(slotStart)
  })
}
