import Status from '@/components/core/Status'
import Typography from '@/components/core/Typography'
import type { CalendarSession } from '@/module/bookings/types'

interface CalendarSessionListItemProps {
  session: CalendarSession
  durationLabel: string
  specialRequestsLabel: string
  customerLabel: string
  emailLabel: string
  phoneLabel: string
}

export const CalendarSessionListItem = ({
  session,
  durationLabel,
  specialRequestsLabel,
  customerLabel,
  emailLabel,
  phoneLabel
}: CalendarSessionListItemProps) => {
  const hasCustomerDetails =
    !!session.customer?.name ||
    !!session.customer?.email ||
    !!session.customer?.phone

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-gray-100 bg-muted/40 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Typography className="text-sm font-semibold text-party-charcoal">
            {session.title}
          </Typography>
          <Typography className="text-xs text-party-gray">
            {session.endTime
              ? `${session.startTime} – ${session.endTime}`
              : session.startTime}
          </Typography>
        </div>

        <div className="flex flex-col items-end gap-1">
          {session.price !== undefined && (
            <Typography className="text-xs font-semibold text-party-charcoal">
              ${session.price}
            </Typography>
          )}
          <Status status={session.status} />
        </div>
      </div>

      <div className="space-y-1">
        {hasCustomerDetails && (
          <>
            {session.customer?.name && (
              <Typography variant="extraSmall" className="text-party-gray">
                <span className="font-semibold">{customerLabel}:</span>{' '}
                {session.customer.name}
              </Typography>
            )}
            {session.customer?.email && (
              <Typography variant="extraSmall" className="text-party-gray">
                <span className="font-semibold">{emailLabel}:</span>{' '}
                {session.customer.email}
              </Typography>
            )}
            {session.customer?.phone && (
              <Typography variant="extraSmall" className="text-party-gray">
                <span className="font-semibold">{phoneLabel}:</span>{' '}
                {session.customer.phone}
              </Typography>
            )}
          </>
        )}

        {session.duration && (
          <Typography variant="extraSmall" className="text-party-gray">
            <span className="font-semibold">{durationLabel}:</span>{' '}
            {session.duration}
          </Typography>
        )}

        {session.specialRequests && (
          <Typography variant="extraSmall" className="text-party-gray">
            <span className="font-semibold">{specialRequestsLabel}:</span>{' '}
            {session.specialRequests}
          </Typography>
        )}
      </div>
    </div>
  )
}
