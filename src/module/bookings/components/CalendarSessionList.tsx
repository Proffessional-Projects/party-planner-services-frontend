import AsyncListState from '@/components/core/AsyncListState'
import strings from '@/locales/en.json'
import type { CalendarSession } from '@/module/bookings/types'

import { CalendarSessionListItem } from './CalendarSessionListItem'

const { bookings } = strings

interface CalendarSessionListProps {
  isLoading: boolean
  sessions: CalendarSession[]
  emptyHeading: string
  durationLabel: string
  specialRequestsLabel: string
}

export const CalendarSessionList = ({
  isLoading,
  sessions,
  emptyHeading,
  durationLabel,
  specialRequestsLabel
}: CalendarSessionListProps) => {
  return (
    <AsyncListState
      isLoading={isLoading}
      items={sessions}
      emptyHeading={emptyHeading}
      loader={
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="flex flex-col gap-2 rounded-lg border border-gray-100 bg-muted/40 p-3"
            >
              <div className="h-3 w-2/3 animate-pulse rounded-full bg-gray-200" />
              <div className="h-3 w-1/3 animate-pulse rounded-full bg-gray-100" />
              <div className="h-3 w-1/4 animate-pulse rounded-full bg-gray-100" />
            </div>
          ))}
        </div>
      }
    >
      {(items) => (
        <div className="mt-4 flex flex-col gap-3">
          <div className="max-h-[465px] space-y-3 overflow-y-auto pr-1">
            {items.map((session) => (
              <CalendarSessionListItem
                key={session.id}
                session={session}
                durationLabel={durationLabel}
                specialRequestsLabel={specialRequestsLabel}
                customerLabel={bookings.calendar.sessionList.customerLabel}
                emailLabel={bookings.calendar.sessionList.emailLabel}
                phoneLabel={bookings.calendar.sessionList.phoneLabel}
              />
            ))}
          </div>
        </div>
      )}
    </AsyncListState>
  )
}
