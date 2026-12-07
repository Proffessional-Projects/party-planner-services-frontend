import dayjs from 'dayjs'

import type { WeekdayKey } from '@/module/availability/types'
import type { ListingVendor, VendorAvailability } from '@/module/listing/types'

/**
 * Maps dayjs day number (0 = Sunday) to weekday key
 */
const DAYJS_TO_WEEKDAY: Record<number, WeekdayKey> = {
  0: 'sunday',
  1: 'monday',
  2: 'tuesday',
  3: 'wednesday',
  4: 'thursday',
  5: 'friday',
  6: 'saturday'
}

/**
 * Gets the weekday key from a date
 */
export const getWeekdayKey = (date: Date): WeekdayKey => {
  const dayOfWeek = dayjs(date).day()
  return DAYJS_TO_WEEKDAY[dayOfWeek]
}

/**
 * Extracts vendor availability from listing vendor object or vendorAvailability field
 */
export const extractVendorAvailability = (
  vendorId?: ListingVendor | string,
  vendorAvailability?: VendorAvailability
): VendorAvailability | undefined => {
  // First check if vendorAvailability is directly provided
  if (vendorAvailability) return vendorAvailability

  // Check if availability is on vendorId object
  if (vendorId && typeof vendorId === 'object' && 'isAvailable' in vendorId) {
    return {
      isAvailable: vendorId.isAvailable ?? true,
      availability: vendorId.availability
    }
  }

  return undefined
}

/**
 * Checks if a date is available based on vendor availability
 */
export const isDateAvailable = (
  date: Date,
  vendorAvailability?: VendorAvailability
): boolean => {
  // If no availability data, allow all dates
  if (!vendorAvailability) {
    return true
  }

  // If vendor is not available at all, disable all dates
  if (vendorAvailability.isAvailable === false) {
    return false
  }

  // If no availability schedule, allow all dates
  if (!vendorAvailability.availability) {
    return true
  }

  const weekdayKey = getWeekdayKey(date)
  const dayAvailability = vendorAvailability.availability[weekdayKey]

  // If no availability for this day, disable it
  if (!dayAvailability) {
    return false
  }

  // If there are time slots, the day is available
  // If time slots array is empty, the day is not available
  return dayAvailability.timeSlots && dayAvailability.timeSlots.length > 0
}

/**
 * Gets available time slots for a specific date based on vendor availability
 */
export const getAvailableTimeSlots = (
  date: Date,
  vendorAvailability?: VendorAvailability
): string[] => {
  // If no availability data, return all time options
  if (!vendorAvailability?.availability) {
    return []
  }

  const weekdayKey = getWeekdayKey(date)
  const dayAvailability = vendorAvailability.availability[weekdayKey]

  // If no availability for this day, return empty array
  if (!dayAvailability || dayAvailability.timeSlots.length === 0) {
    return []
  }

  // Extract all available start times from time slots
  const availableTimes = new Set<string>()

  dayAvailability.timeSlots.forEach((slot) => {
    const { startTime } = slot
    const { endTime } = slot

    // Parse times (format: "HH:mm")
    const [startHour, startMinute] = startTime.split(':').map(Number)
    const [endHour, endMinute] = endTime.split(':').map(Number)

    const startMinutes = startHour * 60 + startMinute
    const endMinutes = endHour * 60 + endMinute

    // Generate all hour slots within the time range (inclusive of end time)
    // e.g., if slot is 09:00-23:00, allow 09:00, 10:00, ..., 23:00
    for (let minutes = startMinutes; minutes <= endMinutes; minutes += 60) {
      const hour = Math.floor(minutes / 60)
      const timeString = `${hour.toString().padStart(2, '0')}:00`
      availableTimes.add(timeString)
    }
  })

  return Array.from(availableTimes).sort()
}
