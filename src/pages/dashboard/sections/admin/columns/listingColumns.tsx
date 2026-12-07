import { useState } from 'react'
import { CheckCircle2, Eye, MoreVertical, XCircle } from 'lucide-react'

import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import Status from '@/components/core/Status'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import ListingDetailsModal from '@/components/listingCard/ListingDetailsModal'
import ListingImageGallery from '@/components/listingCard/ListingImageGallery'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { useUpdateListingStatus } from '@/module/admin/hooks'
import {
  MODAL_STATE,
  StatusBadgeVariant
} from '@/module/common/constants/common'
import type { DropdownMenuItemShape } from '@/module/common/types'
import { LISTING_STATUS } from '@/module/listing/constants/enums'
import type { CreateListingResponse } from '@/module/listing/types'
import {
  formatListingRateDisplay,
  formatRateType,
  getStatusBadgeVariant
} from '@/module/listing/utils'
import type { ColumnDef } from '@tanstack/react-table'

const { listingManagement, userManagement } = strings.dashboard

const formatListingType = (listingType: string): string => {
  return listingType.charAt(0).toUpperCase() + listingType.slice(1)
}

const getListingStatusVariant = (
  status?: LISTING_STATUS
): StatusBadgeVariant => {
  switch (status) {
    case LISTING_STATUS.APPROVED:
      return StatusBadgeVariant.Emerald
    case LISTING_STATUS.PENDING:
      return StatusBadgeVariant.Amber
    case LISTING_STATUS.SUSPENDED:
      return StatusBadgeVariant.Red
    case LISTING_STATUS.REJECTED:
      return StatusBadgeVariant.Red
    default:
      return StatusBadgeVariant.Blue
  }
}

const formatListingStatus = (status?: LISTING_STATUS): string => {
  switch (status) {
    case LISTING_STATUS.PENDING:
      return listingManagement.status.pending
    case LISTING_STATUS.APPROVED:
      return listingManagement.status.approved
    case LISTING_STATUS.SUSPENDED:
      return listingManagement.status.suspended
    case LISTING_STATUS.REJECTED:
      return listingManagement.status.rejected
    default:
      return '-'
  }
}

const ViewImagesCell = ({ listing }: { listing: CreateListingResponse }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  if (!listing.images || listing.images.length === 0) {
    return (
      <Typography variant="extraSmall" className="text-muted-foreground">
        No images
      </Typography>
    )
  }

  return (
    <ListingImageGallery
      images={listing.images}
      title={listing.title}
      currentImageIndex={currentImageIndex}
      onImageIndexChange={setCurrentImageIndex}
      trigger={
        <Button variant="link" size="sm" className="text-blue-600">
          View Images
        </Button>
      }
    />
  )
}

const ListingActionsCell = ({
  listing
}: {
  listing: CreateListingResponse
}) => {
  const [approveModalOpen, setApproveModalOpen] = useState(false)
  const [suspendModalOpen, setSuspendModalOpen] = useState(false)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const { mutate: updateStatus, isPending } = useUpdateListingStatus()

  const handleApprove = () => {
    updateStatus(
      {
        id: listing._id,
        payload: { status: LISTING_STATUS.APPROVED }
      },
      {
        onSuccess: () => {
          setApproveModalOpen(false)
        }
      }
    )
  }

  const handleSuspend = () => {
    updateStatus(
      {
        id: listing._id,
        payload: { status: LISTING_STATUS.SUSPENDED }
      },
      {
        onSuccess: () => {
          setSuspendModalOpen(false)
        }
      }
    )
  }

  const handleReject = () => {
    updateStatus(
      {
        id: listing._id,
        payload: { status: LISTING_STATUS.REJECTED }
      },
      {
        onSuccess: () => {
          setRejectModalOpen(false)
        }
      }
    )
  }

  const getListingActions = (): DropdownMenuItemShape[] => {
    const base: DropdownMenuItemShape[] = [
      {
        key: 'viewDetails',
        label: listingManagement.actions.viewDetails,
        icon: <Eye className="size-4" />,
        onClick: () => setIsDetailsOpen(true)
      }
    ]

    switch (listing.status) {
      case LISTING_STATUS.PENDING:
        return base.concat([
          {
            key: 'approve',
            label: listingManagement.actions.approve,
            icon: <CheckCircle2 className="size-4" />,
            onClick: () => setApproveModalOpen(true)
          },
          {
            key: 'reject',
            label: listingManagement.actions.reject,
            icon: <XCircle className="size-4" />,
            onClick: () => setRejectModalOpen(true)
          }
        ])

      case LISTING_STATUS.APPROVED:
        return base.concat([
          {
            key: 'suspend',
            label: listingManagement.actions.suspend,
            icon: <XCircle className="size-4" />,
            onClick: () => setSuspendModalOpen(true)
          }
        ])

      case LISTING_STATUS.REJECTED:
      case LISTING_STATUS.SUSPENDED:
        return base.concat([
          {
            key: 'approve',
            label:
              LISTING_STATUS.SUSPENDED === listing.status
                ? listingManagement.actions.unsuspend
                : listingManagement.actions.approve,
            icon: <CheckCircle2 className="size-4" />,
            onClick: () => setApproveModalOpen(true)
          }
        ])

      default:
        return base
    }
  }

  return (
    <>
      <Dropdown
        variant="menu"
        trigger={
          <Button variant="ghost" size="sm">
            <MoreVertical className="size-4" />
          </Button>
        }
        menuClassName="w-36"
        options={getListingActions()}
        onChange={() => {}}
      />

      <ListingDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        listing={listing}
        isVendorViewer={false}
        showActions={false}
        canBookNow={false}
      />

      <ConfirmationModal
        isOpen={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        label={
          LISTING_STATUS.SUSPENDED === listing.status
            ? listingManagement.modals.approve.titleSuspend
            : listingManagement.modals.approve.title
        }
        description={
          LISTING_STATUS.SUSPENDED === listing.status
            ? listingManagement.modals.approve.descriptionSuspend
            : listingManagement.modals.approve.description
        }
        primaryBtnLabel={listingManagement.modals.confirm}
        primaryBtnAction={handleApprove}
        secondaryBtnLabel={listingManagement.modals.cancel}
        secondaryBtnAction={() => setApproveModalOpen(false)}
        state={MODAL_STATE.SUCCESS}
        loading={isPending}
      />

      <ConfirmationModal
        isOpen={suspendModalOpen}
        onClose={() => setSuspendModalOpen(false)}
        label={listingManagement.modals.suspend.title}
        description={listingManagement.modals.suspend.description}
        primaryBtnLabel={listingManagement.modals.confirm}
        primaryBtnAction={handleSuspend}
        secondaryBtnLabel={listingManagement.modals.cancel}
        secondaryBtnAction={() => setSuspendModalOpen(false)}
        state={MODAL_STATE.WARNING}
        loading={isPending}
      />

      <ConfirmationModal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        label={listingManagement.modals.reject.title}
        description={listingManagement.modals.reject.description}
        primaryBtnLabel={listingManagement.modals.confirm}
        primaryBtnAction={handleReject}
        secondaryBtnLabel={listingManagement.modals.cancel}
        secondaryBtnAction={() => setRejectModalOpen(false)}
        state={MODAL_STATE.WARNING}
        loading={isPending}
      />
    </>
  )
}

export const listingColumns: ColumnDef<CreateListingResponse>[] = [
  {
    accessorKey: 'title',
    header: listingManagement.columns.listing,
    cell: ({ row }) => {
      const listing = row.original
      return (
        <div className="min-w-[200px]">
          <Typography variant="extraSmall" className="font-semibold">
            {listing.title}
          </Typography>
          <Typography
            variant="verySmall"
            className="line-clamp-3 text-muted-foreground"
          >
            {listing.location?.address}
          </Typography>
        </div>
      )
    }
  },
  {
    accessorKey: 'description',
    header: listingManagement.columns.description,
    cell: ({ row }) => {
      const { description } = row.original

      return (
        <Typography
          variant="extraSmall"
          className="line-clamp-3 w-[250px] text-muted-foreground"
        >
          {description || '-'}
        </Typography>
      )
    }
  },
  {
    accessorKey: 'vendorId',
    header: listingManagement.columns.vendor,
    cell: ({ row }) => {
      const vendor = row.original.vendorId
      return (
        <div className="min-w-[150px]">
          <Typography variant="extraSmall" className="font-medium">
            {vendor.name}
          </Typography>
          <Typography
            variant="verySmall"
            className="break-all text-muted-foreground"
          >
            {vendor.email}
          </Typography>
        </div>
      )
    }
  },
  {
    accessorKey: 'listingType',
    header: listingManagement.columns.listingType,
    cell: ({ row }) => {
      const listingType = row.getValue('listingType') as string
      return (
        <Status
          variant={getStatusBadgeVariant(listingType)}
          label={formatListingType(listingType)}
        />
      )
    }
  },
  {
    accessorKey: 'category',
    header: listingManagement.columns.category,
    cell: ({ row }) => {
      const { category } = row.original

      const categories = Array.isArray(category) ? category : [category]

      if (categories.length === 1) {
        return (
          <Typography variant="extraSmall" className="text-nowrap font-medium">
            {categories[0] || '-'}
          </Typography>
        )
      }

      return (
        <div className="space-y-1">
          {categories.map((cat, index) => (
            <Typography
              key={index}
              variant="extraSmall"
              className="text-nowrap font-medium"
            >
              {cat || '-'}
            </Typography>
          ))}
        </div>
      )
    }
  },
  {
    id: 'images',
    header: listingManagement.columns.images,
    cell: ({ row }) => {
      const listing = row.original
      return <ViewImagesCell listing={listing} />
    }
  },
  {
    accessorKey: 'rate',
    header: listingManagement.columns.rate,
    cell: ({ row }) => {
      const listing = row.original
      const formattedRates = formatListingRateDisplay(listing)

      if (formattedRates.length === 1) {
        return (
          <Typography variant="extraSmall" className="flex gap-1 font-semibold">
            {formattedRates[0].label}:
            <span className="ml-1 font-medium">${formattedRates[0].price}</span>
          </Typography>
        )
      }

      // Multiple rates (equipment per-item pricing)
      return (
        <div className="w-full space-y-1 text-nowrap">
          {formattedRates.map((rate, index) => (
            <Typography
              key={index}
              variant="extraSmall"
              className="flex gap-1 font-semibold"
            >
              {rate.label}:
              <span className="ml-1 font-medium">${rate.price}</span>
            </Typography>
          ))}
        </div>
      )
    }
  },
  {
    accessorKey: 'rateType',
    header: listingManagement.columns.rateType,
    cell: ({ row }) => {
      const listing = row.original
      return (
        <Typography variant="extraSmall" className="min-w-[100px]">
          {formatRateType(listing.rateType || '')}
        </Typography>
      )
    }
  },
  {
    accessorKey: 'status',
    header: listingManagement.columns.status,
    cell: ({ row }) => {
      const status = row.original.status as LISTING_STATUS | undefined
      return (
        <Status
          variant={getListingStatusVariant(status)}
          label={formatListingStatus(status)}
        />
      )
    }
  },
  {
    accessorKey: 'totalBookings',
    header: listingManagement.columns.totalBookings,
    cell: ({ row }) => {
      const { totalBookings } = row.original
      return (
        <Typography variant="extraSmall" className="text-nowrap font-medium">
          {totalBookings ?? 0}
        </Typography>
      )
    }
  },
  {
    id: 'actions',
    header: userManagement.columns.actions,
    cell: ({ row }) => {
      const listing = row.original
      return <ListingActionsCell listing={listing} />
    }
  }
]
