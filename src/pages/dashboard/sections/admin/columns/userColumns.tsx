import { useState } from 'react'
import { CheckCircle2, MoreVertical, XCircle } from 'lucide-react'

import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import ProfileAvatar from '@/components/core/ProfileAvatar'
import Status from '@/components/core/Status'
import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import ListingImageGallery from '@/components/listingCard/ListingImageGallery'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { USER_STATUS } from '@/module/admin/constant'
import { useUpdateVendorStatus } from '@/module/admin/hooks'
import type { AdminUser } from '@/module/admin/types'
import { getStatusBadgeVariantAdmin } from '@/module/admin/utils'
import {
  MODAL_STATE,
  StatusBadgeVariant
} from '@/module/common/constants/common'
import type { DropdownMenuItemShape } from '@/module/common/types'
import { FOLDER_NAME } from '@/module/media/constant'
import { useFileDownloadUrl } from '@/module/media/hooks'
import type { ColumnDef } from '@tanstack/react-table'

// Re-export AdminUser as User for backward compatibility with existing code
export type User = AdminUser

// Avatar Cell Component - Must be a separate component to use hooks
const AvatarCell = ({ user }: { user: User }) => {
  const avatarMediaFile = user.avatar
    ? {
        fileName: user.avatar.fileName,
        folderName: user.avatar.folderName as FOLDER_NAME | undefined
      }
    : null

  const { data: avatarDownloadUrl } = useFileDownloadUrl(
    avatarMediaFile,
    !!avatarMediaFile
  )

  return (
    <div className="flex w-[250px] gap-2">
      <ProfileAvatar
        src={avatarDownloadUrl?.url || undefined}
        name={user.name}
        subtitle={user.email}
        subtitleClassName="break-all"
        size="sm"
      />
    </div>
  )
}

const ViewImagesCell = ({ user }: { user: User }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  if (!user.verificationId || user.verificationId.length === 0) {
    return (
      <Typography variant="extraSmall" className="text-muted-foreground">
        No images
      </Typography>
    )
  }

  return (
    <ListingImageGallery
      images={user.verificationId}
      title={user.name}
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

// Vendor Actions Cell Component with confirmation modals
const VendorActionsCell = ({ user }: { user: User }) => {
  const [approveModalOpen, setApproveModalOpen] = useState(false)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [suspendModalOpen, setSuspendModalOpen] = useState(false)

  const { mutate: updateVendorStatus, isPending } = useUpdateVendorStatus()

  const handleApprove = () => {
    updateVendorStatus(
      {
        id: user._id,
        payload: { status: USER_STATUS.VERIFIED }
      },
      {
        onSuccess: () => {
          setApproveModalOpen(false)
        }
      }
    )
  }

  const handleReject = (reason?: string) => {
    updateVendorStatus(
      {
        id: user._id,
        payload: {
          status: USER_STATUS.REJECTED,
          ...(reason && { reason })
        }
      },
      {
        onSuccess: () => {
          setRejectModalOpen(false)
        }
      }
    )
  }

  const handleSuspend = (reason?: string) => {
    updateVendorStatus(
      {
        id: user._id,
        payload: {
          status: USER_STATUS.SUSPENDED,
          ...(reason && { reason })
        }
      },
      {
        onSuccess: () => {
          setSuspendModalOpen(false)
        }
      }
    )
  }

  const getVendorActions = (): DropdownMenuItemShape[] => {
    switch (user.status) {
      case USER_STATUS.UNAPPROVED:
        return [
          {
            key: 'approve-vendor',
            label: strings.dashboard.userManagement.actions.approveVendor,
            icon: <CheckCircle2 className="size-4" />,
            onClick: () => setApproveModalOpen(true)
          },
          {
            key: 'reject-vendor',
            label: strings.dashboard.userManagement.actions.rejectVendor,
            icon: <XCircle className="size-4" />,
            onClick: () => setRejectModalOpen(true)
          }
        ]

      case USER_STATUS.VERIFIED:
        return [
          {
            key: 'suspend-vendor',
            label: strings.dashboard.userManagement.actions.suspendAccount,
            icon: <XCircle className="size-4" />,
            onClick: () => setSuspendModalOpen(true)
          }
        ]

      case USER_STATUS.SUSPENDED:
      case USER_STATUS.REJECTED:
        return [
          {
            key: 'approve-vendor',
            label:
              USER_STATUS.SUSPENDED === user.status
                ? strings.dashboard.userManagement.actions.unSuspendAccount
                : strings.dashboard.userManagement.actions.approveVendor,
            icon: <CheckCircle2 className="size-4" />,
            onClick: () => setApproveModalOpen(true)
          }
        ]

      default:
        return []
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
        menuClassName="w-40"
        options={getVendorActions()}
        onChange={() => {}}
      />

      <ConfirmationModal
        isOpen={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        label={
          USER_STATUS.SUSPENDED === user.status
            ? strings.dashboard.userManagement.modals.approveVendor
                .titleUnSuspend
            : strings.dashboard.userManagement.modals.approveVendor.title
        }
        description={
          USER_STATUS.SUSPENDED === user.status
            ? strings.dashboard.userManagement.modals.approveVendor
                .descriptionUnSuspend
            : strings.dashboard.userManagement.modals.approveVendor.description
        }
        primaryBtnLabel={strings.dashboard.userManagement.modals.confirm}
        primaryBtnAction={handleApprove}
        secondaryBtnLabel={strings.dashboard.userManagement.modals.cancel}
        secondaryBtnAction={() => setApproveModalOpen(false)}
        state={MODAL_STATE.SUCCESS}
        loading={isPending}
      />

      <ConfirmationModal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        label={strings.dashboard.userManagement.modals.rejectVendor.title}
        description={
          strings.dashboard.userManagement.modals.rejectVendor.description
        }
        reasonKey="rejectReason"
        reasonLabel={strings.dashboard.userManagement.modals.reasonLabel}
        reasonPlaceholder={
          strings.dashboard.userManagement.modals.reasonPlaceholder
        }
        primaryBtnLabel={strings.dashboard.userManagement.modals.confirm}
        primaryBtnAction={handleReject}
        secondaryBtnLabel={strings.dashboard.userManagement.modals.cancel}
        secondaryBtnAction={() => setRejectModalOpen(false)}
        state={MODAL_STATE.WARNING}
        loading={isPending}
      />

      <ConfirmationModal
        isOpen={suspendModalOpen}
        onClose={() => setSuspendModalOpen(false)}
        label={strings.dashboard.userManagement.modals.suspendVendor.title}
        description={
          strings.dashboard.userManagement.modals.suspendVendor.description
        }
        reasonKey="suspendReason"
        reasonLabel={strings.dashboard.userManagement.modals.reasonLabel}
        reasonPlaceholder={
          strings.dashboard.userManagement.modals.reasonPlaceholder
        }
        primaryBtnLabel={strings.dashboard.userManagement.modals.confirm}
        primaryBtnAction={handleSuspend}
        secondaryBtnLabel={strings.dashboard.userManagement.modals.cancel}
        secondaryBtnAction={() => setSuspendModalOpen(false)}
        state={MODAL_STATE.WARNING}
        loading={isPending}
      />
    </>
  )
}

// Customer Columns
export const customerColumns: ColumnDef<User>[] = [
  {
    accessorKey: 'name',
    header: strings.dashboard.userManagement.columns.name,
    cell: ({ row }) => {
      const user = row.original
      return <AvatarCell user={user} />
    }
  },
  {
    accessorKey: 'phone',
    header: strings.dashboard.userManagement.columns.phone,
    cell: ({ row }) => {
      const phone = row.getValue('phone') as string | undefined
      return <Typography variant="extraSmall">{phone || '-'}</Typography>
    }
  },
  {
    accessorKey: 'pinLocation',
    header: strings.dashboard.userManagement.columns.location,
    cell: ({ row }) => {
      const location = row.getValue('pinLocation') as
        | { address: string }
        | undefined
      return (
        <Typography variant="extraSmall" className="max-w-[200px] truncate">
          {location?.address || '-'}
        </Typography>
      )
    }
  },
  {
    accessorKey: 'favorites',
    header: strings.dashboard.userManagement.columns.favoritesCount,
    cell: ({ row }) => {
      const favorites = (row.getValue('favorites') as string[]) || []
      const count = favorites.length
      return <Typography variant="extraSmall">{count}</Typography>
    }
  },
  {
    accessorKey: 'createdAt',
    header: strings.dashboard.userManagement.columns.joined,
    cell: ({ row }) => (
      <Typography variant="extraSmall">
        {new Date(row.getValue('createdAt') as string).toLocaleDateString()}
      </Typography>
    )
  }
]

// Vendor Columns
export const vendorColumns: ColumnDef<User>[] = [
  {
    accessorKey: 'name',
    header: strings.dashboard.userManagement.columns.name,
    cell: ({ row }) => {
      const user = row.original
      return <AvatarCell user={user} />
    }
  },
  {
    accessorKey: 'phone',
    header: strings.dashboard.userManagement.columns.phone,
    cell: ({ row }) => {
      const phone = row.getValue('phone') as string | undefined
      return <Typography variant="extraSmall">{phone || '-'}</Typography>
    }
  },
  {
    accessorKey: 'status',
    header: strings.dashboard.userManagement.columns.status,
    cell: ({ row }) => {
      const status = row.getValue('status') as string
      return (
        <Status
          variant={getStatusBadgeVariantAdmin(status)}
          label={status.replace('_', ' ')}
        />
      )
    }
  },
  {
    accessorKey: 'isAvailable',
    header: strings.dashboard.userManagement.columns.isAvailable,
    cell: ({ row }) => {
      const isAvailable = row.getValue('isAvailable') as boolean | undefined
      return (
        <Status
          variant={
            isAvailable ? StatusBadgeVariant.Emerald : StatusBadgeVariant.Red
          }
          label={isAvailable ? 'Available' : 'Unavailable'}
        />
      )
    }
  },
  {
    accessorKey: 'verificationId',
    header: strings.dashboard.userManagement.columns.verificationIds,
    cell: ({ row }) => {
      const user = row.original as User
      return <ViewImagesCell user={user} />
    }
  },
  {
    accessorKey: 'businessName',
    header: strings.dashboard.userManagement.columns.businessName,
    cell: ({ row }) => {
      const businessName = row.getValue('businessName') as string | undefined
      return (
        <Typography variant="extraSmall" className="w-[150px]">
          {businessName || '-'}
        </Typography>
      )
    }
  },
  {
    accessorKey: 'pinLocation',
    header: strings.dashboard.userManagement.columns.location,
    cell: ({ row }) => {
      const location = row.getValue('pinLocation') as
        | { address: string }
        | undefined
      return (
        <Typography variant="extraSmall" className="w-[200px] break-all">
          {location?.address || '-'}
        </Typography>
      )
    }
  },
  {
    accessorKey: 'createdAt',
    header: strings.dashboard.userManagement.columns.joined,
    cell: ({ row }) => (
      <Typography variant="extraSmall">
        {new Date(row.getValue('createdAt') as string).toLocaleDateString()}
      </Typography>
    )
  },
  {
    id: 'actions',
    header: strings.dashboard.userManagement.columns.actions,
    cell: ({ row }) => {
      const user = row.original
      return <VendorActionsCell user={user} />
    }
  }
]

// Default export for backward compatibility (will use customer columns by default)
export const userColumns = customerColumns
