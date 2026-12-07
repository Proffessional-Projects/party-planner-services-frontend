import { useEffect, useMemo, useState } from 'react'
import dayjs, { Dayjs } from 'dayjs'

import Pagination from '@/components/core/Pagination'
import Typography from '@/components/core/Typography'
import { Calendar } from '@/components/ui/calendar'
import strings from '@/locales/en.json'
import { CalendarSessionList } from '@/module/bookings/components/CalendarSessionList'
import {
  useMonthWiseBookings,
  useVendorBookingsCalendar
} from '@/module/bookings/hooks'

const { bookings } = strings

export const CalendarSessionsPanel = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(() => dayjs())
  const [visibleMonth, setVisibleMonth] = useState<Dayjs>(() => dayjs())
  const [currentPage, setCurrentPage] = useState<number>(1)

  const {
    sessionsByDate,
    isLoading: isLoadingSessions,
    pagination
  } = useVendorBookingsCalendar(selectedDate, currentPage)

  const eventDates = useMemo(
    () => Object.keys(sessionsByDate).map((isoDate) => dayjs(isoDate).toDate()),
    [sessionsByDate]
  )

  const { data: monthWiseBookings } = useMonthWiseBookings({
    month: visibleMonth.format('MM'),
    year: visibleMonth.year()
  })

  const dayCountsByDateKey = useMemo(() => {
    if (!monthWiseBookings?.dateCounts) return {}

    return monthWiseBookings.dateCounts.reduce<Record<string, number>>(
      (accumulator, current) => {
        accumulator[current.date] = current.count
        return accumulator
      },
      {}
    )
  }, [monthWiseBookings])

  const selectedDateKey = useMemo(
    () => selectedDate.format('YYYY-MM-DD'),
    [selectedDate]
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [selectedDateKey])

  const sessionsForSelectedDate = sessionsByDate[selectedDateKey] ?? []

  const handleSelectDate = (date?: Date) => {
    const next = date ? dayjs(date) : null
    if (!next?.isValid()) return
    setSelectedDate(next)
  }

  const handleMonthChange = (date?: Date) => {
    const next = date ? dayjs(date) : null
    if (!next?.isValid()) return
    setVisibleMonth(next)
  }

  return (
    <div className="grid gap-6 pb-4 md:items-stretch lg:grid-cols-2 xl:grid-cols-3">
      <div className="flex h-fit rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <Calendar
          mode="single"
          selected={selectedDate.toDate()}
          onSelect={handleSelectDate}
          month={visibleMonth.toDate()}
          onMonthChange={handleMonthChange}
          buttonVariant="outline"
          className="w-full"
          modifiers={{ hasSession: eventDates }}
          dayCountsByDateKey={dayCountsByDateKey}
        />
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm xl:col-span-2">
        <Typography className="text-sm font-semibold text-party-charcoal md:text-base">
          {selectedDate.isValid()
            ? selectedDate.format('dddd, MMMM D, YYYY')
            : dayjs().format('dddd, MMMM D, YYYY')}
        </Typography>

        <CalendarSessionList
          isLoading={isLoadingSessions}
          sessions={sessionsForSelectedDate}
          emptyHeading={bookings.calendar.noSessions}
          durationLabel={bookings.calendar.durationLabel}
          specialRequestsLabel={bookings.calendar.specialRequestsLabel}
        />

        {pagination && pagination.totalPages > 1 && (
          <div className="mt-4 flex justify-center">
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={setCurrentPage}
              className="w-full justify-center"
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default CalendarSessionsPanel
