import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import strings from '@/locales/en.json'
import { USER_STATUS } from '@/module/admin/constant'
import { VendorStatusInfoModal } from '@/module/auth/components/VendorStatusInfoModal'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import {
  type DashboardTabId,
  getDashboardTabsForRole
} from '@/module/common/constants/dashboard'
import { useGetUser } from '@/module/settings/hooks'
import { RestrictedSection } from '@/pages/dashboard/sections/RestrictedSection'
import { ROUTES } from '@/routes'

export const DashboardOverviewPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [userStatus, setUserStatus] = useState<
    USER_STATUS.UNAPPROVED | USER_STATUS.REJECTED | null
  >(null)

  // Fetch latest user data to keep auth store in sync
  useGetUser(!!user)

  useEffect(() => {
    if (
      user?.status === USER_STATUS.UNAPPROVED ||
      user?.status === USER_STATUS.REJECTED
    ) {
      setIsStatusModalOpen(true)
      setUserStatus(user.status)
    } else {
      setIsStatusModalOpen(false)
      setUserStatus(null)
    }
  }, [user])

  if (!user) {
    return <RestrictedSection />
  }

  const dashboardTabs = getDashboardTabsForRole(user.role)

  const activeTabId: DashboardTabId =
    dashboardTabs.find((tab) => tab.path === location.pathname)?.id ??
    'overview'

  const isVendor = user.role === USER_ROLE.VENDOR
  const isAvailable = user.isAvailable ?? true

  return (
    <Tabs
      value={activeTabId}
      onValueChange={(value) => {
        const nextTab = dashboardTabs.find((tab) => tab.id === value)
        if (nextTab) {
          navigate(nextTab.path)
        }
      }}
      className="w-full space-y-6"
    >
      {/* Availability Warning Message */}
      {isVendor && !isAvailable && (
        <div className="rounded-lg border-2 border-orange-400 bg-orange-50/50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-orange-600" />
            <div className="flex-1">
              <Typography
                variant="extraSmall"
                className="font-semibold text-orange-900"
              >
                {strings.dashboard.availabilityWarning.title}
              </Typography>
              <Typography variant="extraSmall" className="text-orange-800">
                {strings.dashboard.availabilityWarning.description}{' '}
                <Button
                  variant="link"
                  type="button"
                  onClick={() => navigate(ROUTES.DASHBOARD_CALENDAR)}
                  className="h-auto p-0 text-xs font-semibold text-orange-800 underline hover:text-orange-900"
                >
                  {strings.dashboard.availabilityWarning.linkText}
                </Button>{' '}
                {strings.dashboard.availabilityWarning.continuation}
              </Typography>
            </div>
          </div>
        </div>
      )}

      <TabsList className="scrollbar-hide h-12 w-full justify-start gap-1 overflow-x-scroll rounded-lg bg-muted p-1 shadow-sm">
        {dashboardTabs.map((tab) => (
          <TabsTrigger
            key={tab.id}
            value={tab.id}
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-muted-foreground data-[state=active]:bg-pastel-pink/70 data-[state=active]:text-party-charcoal md:text-sm"
          >
            <tab.icon className="size-4" />
            <span>{tab.label}</span>
          </TabsTrigger>
        ))}
      </TabsList>

      {dashboardTabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id}>
          <section className="px-1 sm:px-2 md:px-4">
            <tab.component />
          </section>
        </TabsContent>
      ))}
      {userStatus && (
        <VendorStatusInfoModal open={isStatusModalOpen} status={userStatus} />
      )}
    </Tabs>
  )
}

export default DashboardOverviewPage
