import strings from '@/locales/en.json'

import type { DayAvailability, TimeSlot, WeekdayKey } from './types'

const { common } = strings

export const WEEK_DAYS: { key: WeekdayKey; label: string }[] = [
  { key: 'monday', label: common.weekdays.monday },
  { key: 'tuesday', label: common.weekdays.tuesday },
  { key: 'wednesday', label: common.weekdays.wednesday },
  { key: 'thursday', label: common.weekdays.thursday },
  { key: 'friday', label: common.weekdays.friday },
  { key: 'saturday', label: common.weekdays.saturday },
  { key: 'sunday', label: common.weekdays.sunday }
]

export const DEFAULT_SLOT: TimeSlot = { start: '09:00', end: '17:00' }

export const TIME_OPTIONS: string[] = Array.from(
  { length: 24 },
  (_, hourIndex) => `${hourIndex.toString().padStart(2, '0')}:00`
)

export const buildDefaultAvailability = (): DayAvailability[] =>
  WEEK_DAYS.map((day) => ({
    day: day.key,
    slots: [DEFAULT_SLOT]
  }))

export const buildUnavailableAvailability = (): DayAvailability[] =>
  WEEK_DAYS.map((day) => ({
    day: day.key,
    slots: []
  }))
