export type WeekdayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export interface TimeSlot {
  start: string
  end: string
}

export interface DayAvailability {
  day: WeekdayKey
  slots: TimeSlot[]
}

export interface WeeklyAvailabilityPayload {
  isAcceptingBookings: boolean
  availability: DayAvailability[]
}

export interface AvailabilityTimeSlotApi {
  startTime: string
  endTime: string
}

export interface AvailabilityByWeekdayApi {
  timeSlots: AvailabilityTimeSlotApi[]
}

export type AvailabilityTimeSlotsByWeekdayApi = Partial<
  Record<WeekdayKey, AvailabilityByWeekdayApi>
>

export interface AvailabilityDataApi {
  isAvailable: boolean
  availability: AvailabilityTimeSlotsByWeekdayApi | null
}

export interface AvailabilityApiResponse {
  data: AvailabilityDataApi
  status: number
  message: string
}

export interface ToggleAvailabilityPayload {
  isAvailable: boolean
}

export interface ToggleAvailabilityDataApi {
  isAvailable: boolean
}

export interface ToggleAvailabilityApiResponse {
  data: ToggleAvailabilityDataApi
  status: number
  message: string
}

export interface AvailabilityTimeSlotsApiResponse {
  data: AvailabilityTimeSlotsByWeekdayApi
  status: number
  message: string
}

export interface UpdateAvailabilityTimeSlotsPayload {
  payload: AvailabilityTimeSlotsByWeekdayApi
  isAcceptingBookings?: boolean
}
