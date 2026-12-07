import dayjs from 'dayjs'
import { Eye, Mail, RefreshCcw, ShieldCheck } from 'lucide-react'

import Status from '@/components/core/Status'
import Tooltip from '@/components/core/Tooltip'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { DISPUTE_STATUS } from '@/module/dispute/constants'
import type { Dispute } from '@/module/dispute/types'
import { getDisputeStatusBadgeVariant } from '@/module/dispute/utils'
import type { ColumnDef } from '@tanstack/react-table'

const { disputes, common } = strings

type DisputeTableActions = {
  onView: (dispute: Dispute) => void
  onSendEmail: (dispute: Dispute) => void
  onResolve: (dispute: Dispute) => void
  onRefund: (dispute: Dispute) => void
}

export const getDisputeColumns = (
  actions: DisputeTableActions
): ColumnDef<Dispute>[] => [
  {
    accessorKey: 'bookingId',
    header: disputes.labels.booking,
    cell: ({ row }) => {
      const dispute = row.original
      const booking = dispute.bookingId

      return (
        <div className="w-[200px]">
          <div className="font-semibold">{booking.listingTitle}</div>
          <div className="text-xs text-muted-foreground">
            <span className="font-semibold">Price:</span> {booking.price}
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: 'customerId',
    header: disputes.labels.customer,
    cell: ({ row }) => {
      const dispute = row.original
      const customer = dispute.customerId

      return (
        <div>
          <div className="font-medium">{customer.name}</div>
          <div className="text-xs text-muted-foreground">{customer.email}</div>
          <div className="text-xs text-muted-foreground">
            <span className="font-semibold">{disputes.labels.phone}:</span>{' '}
            {customer.phone ?? '-'}
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: 'vendorId',
    header: disputes.labels.vendor,
    cell: ({ row }) => {
      const dispute = row.original
      const vendor = dispute.vendorId
      return (
        <div>
          <div className="font-medium">{vendor.name}</div>
          <div className="text-xs text-muted-foreground">{vendor.email}</div>
          <div className="text-xs text-muted-foreground">
            <span className="font-semibold">
              {disputes.labels.businessName}:
            </span>{' '}
            {vendor.businessName ?? '-'}
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: 'comments',
    header: disputes.labels.comments,
    cell: ({ row }) => {
      const dispute = row.original
      const { comments } = dispute
      return (
        <div className="line-clamp-4 w-[250px] break-all font-medium">
          {comments}
        </div>
      )
    }
  },
  {
    accessorKey: 'status',
    header: disputes.labels.status,
    cell: ({ row }) => {
      const status = row.getValue('status') as string
      const capitalizedStatus =
        status.charAt(0).toUpperCase() +
        status.slice(1).replace(/_/g, ' ').toLowerCase()
      return (
        <Status
          variant={getDisputeStatusBadgeVariant(status)}
          label={capitalizedStatus}
        />
      )
    }
  },
  {
    accessorKey: 'createdAt',
    header: disputes.labels.created,
    cell: ({ row }) => (
      <div className="w-[100px] text-xs text-muted-foreground">
        {dayjs(row.getValue('createdAt')).format('MMM DD, YYYY')}
      </div>
    )
  },
  {
    accessorKey: 'adminNotes',
    header: disputes.labels.adminNotes,
    cell: ({ row }) => {
      const dispute = row.original
      const { adminNotes } = dispute
      return (
        <div className="line-clamp-2 w-[250px] break-all font-medium">
          {adminNotes ?? '-'}
        </div>
      )
    }
  },
  {
    id: 'actions',
    header: common.actions,
    cell: ({ row }) => {
      const dispute = row.original
      const canShowActionButtons =
        dispute.status !== DISPUTE_STATUS.RESOLVED &&
        dispute.status !== DISPUTE_STATUS.REFUNDED &&
        dispute.status !== DISPUTE_STATUS.CLOSED
      return (
        <div className="flex items-center gap-2">
          <Tooltip content={disputes.actions.viewDetails}>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => actions.onView(dispute)}
              aria-label="View details"
            >
              <Eye className="size-4" />
            </Button>
          </Tooltip>
          <Tooltip content={disputes.actions.sendEmail}>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => actions.onSendEmail(dispute)}
              icon={<Mail className="size-4 text-blue-600" />}
            />
          </Tooltip>
          {canShowActionButtons && (
            <>
              <Tooltip content={disputes.actions.resolveDispute}>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => actions.onResolve(dispute)}
                  icon={<ShieldCheck className="size-4 text-green-600" />}
                />
              </Tooltip>
              <Tooltip content={strings.disputes.actions.processRefund}>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => actions.onRefund(dispute)}
                  icon={<RefreshCcw className="size-4 text-red-600" />}
                />
              </Tooltip>
            </>
          )}
        </div>
      )
    }
  }
]
