import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Info, type LucideIcon, XCircle } from 'lucide-react'

import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import { USER_STATUS } from '@/module/admin/constant'
import { useAuthStore } from '@/module/auth/store'
import { ROUTES } from '@/routes'

const { auth } = strings

interface VendorStatusInfoModalProps {
  open: boolean
  status?: USER_STATUS.UNAPPROVED | USER_STATUS.REJECTED
}

interface StatusConfig {
  icon: LucideIcon
  iconBgColor: string
  iconColor: string
  title: string
  message: string
  signOutLabel: string
  goToBrowseLabel: string
}

export const VendorStatusInfoModal: React.FC<VendorStatusInfoModalProps> = ({
  open,
  status = USER_STATUS.UNAPPROVED
}) => {
  const navigate = useNavigate()
  const { logout, user } = useAuthStore()

  // Determine status from user if not provided
  const currentStatus =
    status || (user?.status as USER_STATUS.UNAPPROVED | USER_STATUS.REJECTED)

  const handleSignOut = () => {
    logout()
  }

  const handleGoToBrowse = () => {
    navigate(ROUTES.BROWSE)
  }

  // Get configuration based on status
  const getStatusConfig = (): StatusConfig => {
    if (currentStatus === USER_STATUS.REJECTED) {
      return {
        icon: XCircle,
        iconBgColor: 'bg-red-100',
        iconColor: 'text-red-600',
        title: auth.rejectedUser.title,
        message: auth.rejectedUser.message,
        signOutLabel: auth.rejectedUser.signOut,
        goToBrowseLabel: auth.rejectedUser.goToBrowse
      }
    }

    // Default to UNAPPROVED
    return {
      icon: Info,
      iconBgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      title: auth.unapprovedUser.title,
      message: auth.unapprovedUser.message,
      signOutLabel: auth.unapprovedUser.signOut,
      goToBrowseLabel: auth.unapprovedUser.goToBrowse
    }
  }

  const config = getStatusConfig()
  const IconComponent = config.icon

  return (
    <Modal
      open={open}
      handleCloseModal={() => {}}
      disableOutsideClick
      isDismissible={false}
      secondaryBtnAction={handleGoToBrowse}
      secondaryBtnLabel={config.goToBrowseLabel}
      primaryBtnAction={handleSignOut}
      primaryBtnLabel={config.signOutLabel}
      title={config.title}
      titleClassName="text-center text-2xl font-bold text-party-charcoal"
      contentClassName="glass-card max-h-[85vh] overflow-y-auto rounded-xl border-white/20 backdrop-blur-xl sm:max-w-md p-6"
    >
      <div className="flex flex-col items-center space-y-4 py-4">
        <div
          className={`flex size-16 items-center justify-center rounded-full ${config.iconBgColor}`}
        >
          <IconComponent className={`size-8 ${config.iconColor}`} />
        </div>
        <Typography
          variant="extraSmall"
          className="text-center text-party-gray"
        >
          {config.message}
        </Typography>
      </div>
    </Modal>
  )
}
