import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Clock, Info } from 'lucide-react'

import Status from '@/components/core/Status'
import Tooltip from '@/components/core/Tooltip'
import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { useAdminDashboard } from '@/module/admin/hooks'
import { useAnalytics } from '@/module/analytics/hooks'
import type {
  CustomerAnalyticsResponse,
  VendorAnalyticsResponse
} from '@/module/analytics/types'
import {
  buildCustomerOverviewStats,
  buildPendingRequests,
  buildUpcomingEvents,
  buildVendorOverviewStats
} from '@/module/analytics/utils'
import { useAuthStore } from '@/module/auth/store'
import { StatusBadgeVariant, USER_ROLE } from '@/module/common/constants/common'
import OverviewPanelCard from '@/module/dashboard/components/OverviewPanelCard'
import OverviewStatCard from '@/module/dashboard/components/OverviewStatCard'
import {
  buildAdminDashboardStats,
  DASHBOARD_OVERVIEW_STATS
} from '@/module/dashboard/constants'
import CreateListingFormModal from '@/module/listing/components/CreateListingFormModal'
import CreateListingSelectionModal from '@/module/listing/components/CreateListingSelectionModal'
import { LISTING_TYPE } from '@/module/listing/constants/enums'
import { useHasCreatedListing } from '@/module/listing/hooks'
import { useStripeOnboardingStatus } from '@/module/stripe/hooks'
import { ROUTES } from '@/routes'

const { overviewSection, listing } = strings

export const OverviewSection = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  // Centralize role + analytics typing
  const role = user?.role
  const isVendor = role === USER_ROLE.VENDOR
  const isAdmin = role === USER_ROLE.ADMIN
  const isCustomer = role === USER_ROLE.CUSTOMER

  const { data: hasCreatedListing, isLoading: isHasCreatedListingLoading } =
    useHasCreatedListing()
  const { data: analytics, isLoading } = useAnalytics(!!user && !isAdmin)
  const { data: adminDashboard } = useAdminDashboard(isAdmin)
  const { data: onboardingStatus, isLoading: isStripeStatusLoading } =
    useStripeOnboardingStatus({ enabled: !!user && isVendor })

  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false)
  const [selectedType, setSelectedType] = useState<LISTING_TYPE | null>(null)

  const isStripeConnected = onboardingStatus?.onBoardingComplete === true
  const isCreateButtonDisabled = !isStripeConnected || isStripeStatusLoading
  const vendorAnalytics =
    role === USER_ROLE.VENDOR
      ? (analytics as VendorAnalyticsResponse | null)
      : null
  const customerAnalytics =
    role === USER_ROLE.CUSTOMER
      ? (analytics as CustomerAnalyticsResponse | null)
      : null

  // Modal flow handlers
  const openCreateListingFlow = () => {
    setSelectedType(null)
    setIsSelectionModalOpen(true)
  }

  const selectListingType = (type: LISTING_TYPE) => {
    setSelectedType(type)
    setIsSelectionModalOpen(false)
    setIsFormModalOpen(true)
  }

  const backToTypeSelection = () => {
    setIsFormModalOpen(false)
    setIsSelectionModalOpen(true)
  }

  // Transform analytics data for vendor overview stats
  const vendorOverviewStats = useMemo(
    () => (vendorAnalytics ? buildVendorOverviewStats(vendorAnalytics) : null),
    [vendorAnalytics]
  )

  // Transform analytics data for customer overview stats
  const customerOverviewStats = useMemo(
    () =>
      customerAnalytics ? buildCustomerOverviewStats(customerAnalytics) : null,
    [customerAnalytics]
  )

  // Get overview stats based on user role
  const overviewStats = useMemo(() => {
    if (role === USER_ROLE.VENDOR) return vendorOverviewStats
    if (role === USER_ROLE.CUSTOMER) return customerOverviewStats
    if (role === USER_ROLE.ADMIN) return null // Admin gets different stats
    return null
  }, [role, vendorOverviewStats, customerOverviewStats])

  // Transform new bookings for pending requests (vendor) or upcoming events (customer)
  const pendingRequestsItems = useMemo(
    () => (vendorAnalytics ? buildPendingRequests(vendorAnalytics) : null),
    [vendorAnalytics]
  )

  const upcomingEventsItems = useMemo(
    () => (customerAnalytics ? buildUpcomingEvents(customerAnalytics) : null),
    [customerAnalytics]
  )

  // Build admin dashboard stats
  const adminDashboardStats = useMemo(
    () => buildAdminDashboardStats(adminDashboard ?? null),
    [adminDashboard]
  )

  return (
    <>
      <div className="space-y-6 pb-4">
        {isVendor &&
          !isHasCreatedListingLoading &&
          hasCreatedListing?.hasCreatedListing === false && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border p-6 shadow-md md:flex-row md:items-center">
              <div className="space-y-2 md:max-w-2xl">
                <Typography variant="subtitle" className="font-semibold">
                  {overviewSection.heroTitle}
                </Typography>
                <Typography className="text-sm">
                  {overviewSection.heroDescription}
                </Typography>
              </div>

              <div className="flex flex-wrap gap-3 md:justify-end">
                <div className="flex items-center gap-2">
                  <Button
                    variant="gradient"
                    onClick={openCreateListingFlow}
                    disabled={isCreateButtonDisabled}
                  >
                    {overviewSection.createListing}
                  </Button>
                  {!isStripeConnected && (
                    <Tooltip
                      content={listing.listingsSection.stripeTooltip}
                      minWidth="300px"
                    >
                      <Info className="size-5 text-amber-600" />
                    </Tooltip>
                  )}
                </div>
                <Button
                  variant="outline"
                  onClick={() => navigate(ROUTES.HOW_IT_WORKS)}
                >
                  {overviewSection.howItWorks}
                </Button>
              </div>
            </div>
          )}

        {role === USER_ROLE.ADMIN ? (
          <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {adminDashboardStats.map((stat) => {
              const Icon = stat.icon
              return (
                <OverviewStatCard
                  key={stat.id}
                  label={stat.label}
                  value={stat.value}
                  helperText={stat.helperText}
                  icon={<Icon className="size-4 md:size-5" />}
                  isLoading={!adminDashboard}
                />
              )
            })}
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {DASHBOARD_OVERVIEW_STATS.map((stat) => {
              const Icon = stat.icon
              const value = overviewStats?.[stat.id] ?? stat.value
              const statConfig = overviewSection.stats[stat.id]
              return (
                <OverviewStatCard
                  key={stat.id}
                  label={
                    isCustomer && statConfig.customerLabel
                      ? statConfig.customerLabel
                      : statConfig.label
                  }
                  value={value}
                  helperText={
                    isCustomer && statConfig.customerHelperText
                      ? statConfig.customerHelperText
                      : statConfig.helperText
                  }
                  icon={<Icon className="size-4 md:size-5" />}
                  isLoading={isLoading}
                />
              )
            })}
          </section>
        )}

        {!isAdmin && (
          <section className="grid gap-6 lg:grid-cols-2">
            {role === USER_ROLE.VENDOR && (
              <OverviewPanelCard
                title={overviewSection.pendingRequests.title}
                icon={<AlertCircle />}
                isLoading={isLoading}
                items={pendingRequestsItems ?? undefined}
                renderItemRight={() => (
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl px-6"
                    onClick={() =>
                      isVendor && navigate(ROUTES.DASHBOARD_NEW_REQUESTS)
                    }
                  >
                    {overviewSection.pendingRequests.actionLabel}
                  </Button>
                )}
                emptyHeading={overviewSection.pendingRequests.emptyHeading}
                emptyDescription={
                  overviewSection.pendingRequests.emptyDescription
                }
                emptyIcon={<AlertCircle className="size-6" />}
              />
            )}

            {role === USER_ROLE.CUSTOMER && (
              <OverviewPanelCard
                title={overviewSection.upcomingEvents.title}
                icon={<Clock />}
                isLoading={isLoading}
                items={upcomingEventsItems ?? undefined}
                emptyHeading={overviewSection.upcomingEvents.emptyHeading}
                emptyDescription={
                  overviewSection.upcomingEvents.emptyDescription
                }
                emptyIcon={<Clock className="size-6" />}
                renderItemRight={(item) => (
                  <Status
                    variant={StatusBadgeVariant.Blue}
                    label={item.amount?.toString()}
                  />
                )}
              />
            )}
          </section>
        )}
      </div>

      <CreateListingSelectionModal
        isOpen={isSelectionModalOpen}
        onOpenChange={setIsSelectionModalOpen}
        onSelectType={selectListingType}
      />
      <CreateListingFormModal
        isOpen={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        selectedType={selectedType}
        editingListing={null}
        onBackToTypeSelection={backToTypeSelection}
      />
    </>
  )
}

export default OverviewSection
