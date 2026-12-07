import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import localizedFormat from 'dayjs/plugin/localizedFormat'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)
dayjs.extend(localizedFormat)
dayjs.extend(customParseFormat)

const ISO_DATE_PART_REGEX = /^\d{4}-\d{2}-\d{2}$/

export const getIsoDatePart = (dateString?: string): string | undefined => {
  if (!dateString) return undefined
  const datePart = dateString.slice(0, 10)
  return ISO_DATE_PART_REGEX.test(datePart) ? datePart : undefined
}

const DATE_TIME_FORMATS = [
  'YYYY-MM-DD h:mm A',
  'YYYY-MM-DD h A',
  'YYYY-MM-DD HH:mm',
  'YYYY-MM-DD HH:mm:ss'
]

export const parseDateTime = (
  dateString?: string,
  timeString?: string
): dayjs.Dayjs | undefined => {
  const datePart = getIsoDatePart(dateString)
  if (!datePart) return undefined

  if (!timeString?.trim()) {
    const parsed = dayjs(datePart, 'YYYY-MM-DD', true)
    return parsed.isValid() ? parsed : undefined
  }

  const parsed = dayjs(
    `${datePart} ${timeString.trim()}`,
    DATE_TIME_FORMATS,
    true
  )
  return parsed.isValid() ? parsed : undefined
}

export const formatTime24h = (value: dayjs.ConfigType): string => {
  if (!value) return ''
  return dayjs(value).format('HH:mm')
}

export const getRelativeTime = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).fromNow()
}

export const getRelativeTimeShort = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).fromNow(true)
}

export const formatDate = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).format('DD MMM, YYYY')
}

export const formatDateLong = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).format('MMM DD, YYYY')
}

export const formatTime = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).format('h:mm A')
}

export const formatDateTime = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).format('MMM DD, YYYY [at] h:mm A')
}

export const formatInterviewScheduled = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).format('DD MMM, hA')
}

export const getLocalDate = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).format('L')
}

export const getLocalTime = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).format('LT')
}

export const formatInterviewDateWithDay = (dateString: string): string => {
  if (!dateString) return ''
  return dayjs(dateString).format('dddd, MMMM D, YYYY [at] h:mm A')
}
