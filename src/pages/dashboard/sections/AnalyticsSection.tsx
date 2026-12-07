import { useMemo } from 'react'

import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import { useAnalytics } from '@/module/analytics/hooks'
import type {
  CustomerAnalyticsResponse,
  VendorAnalyticsResponse
} from '@/module/analytics/types'
import {
  buildCustomerMonthlyPerformance,
  buildCustomerStats,
  buildVendorMonthlyPerformance,
  buildVendorStats,
  CUSTOMER_INSIGHT_HELPERS,
  CUSTOMER_INSIGHT_LABELS
} from '@/module/analytics/utils'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import OverviewPanelCard from '@/module/dashboard/components/OverviewPanelCard'
import OverviewStatCard from '@/module/dashboard/components/OverviewStatCard'
import {
  CUSTOMER_INSIGHTS_STATS,
  DASHBOARD_ANALYTICS_STATS,
  VENDOR_ANALYTICS_STAT_CONFIG
} from '@/module/dashboard/constants'

const { analyticsSection } = strings

export const AnalyticsSection = () => {
  const { user } = useAuthStore()

  // Centralize role + analytics typing
  const role = user?.role
  const isAdmin = role === USER_ROLE.ADMIN

  const { data: analytics, isLoading } = useAnalytics(!!user && !isAdmin)
  const vendorAnalytics =
    role === USER_ROLE.VENDOR
      ? (analytics as VendorAnalyticsResponse | null)
      : null
  const customerAnalytics =
    role === USER_ROLE.CUSTOMER
      ? (analytics as CustomerAnalyticsResponse | null)
      : null

  // Transform analytics data for vendor analytics stats
  const vendorAnalyticsStats = useMemo(
    () => (vendorAnalytics ? buildVendorStats(vendorAnalytics) : null),
    [vendorAnalytics]
  )

  // Transform analytics data for customer insights stats
  const customerInsightsStats = useMemo(
    () => (customerAnalytics ? buildCustomerStats(customerAnalytics) : null),
    [customerAnalytics]
  )

  // Extract preferred categories from bookings for customer insights
  const preferredCategories = useMemo(() => {
    if (!customerAnalytics) return []

    // Count category occurrences from all bookings
    const categoryCounts = customerAnalytics.newBookings.reduce<
      Record<string, number>
    >((acc, booking) => {
      booking.listingId.category.forEach((category) => {
        acc[category] = (acc[category] || 0) + 1
      })
      return acc
    }, {})

    // Sort by count and return top categories
    return Object.entries(categoryCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([category]) => category)
  }, [customerAnalytics])

  // Transform new bookings for monthly performance display
  const monthlyPerformanceItems = useMemo(() => {
    if (vendorAnalytics) {
      return buildVendorMonthlyPerformance(vendorAnalytics)
        .sort((a, b) => b.id.localeCompare(a.id))
        .slice(0, 6)
    }

    if (customerAnalytics) {
      return buildCustomerMonthlyPerformance(customerAnalytics)
        .sort((a, b) => b.id.localeCompare(a.id))
        .slice(0, 6)
    }

    return null
  }, [vendorAnalytics, customerAnalytics])

  // Render helper for preferred categories
  const renderPreferredCategories = () => {
    if (isLoading) {
      return (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-8 w-24 animate-pulse rounded-full bg-gray-200"
            />
          ))}
        </div>
      )
    }

    if (preferredCategories.length > 0) {
      return (
        <div className="flex flex-wrap gap-2">
          {preferredCategories.map((category) => (
            <span
              key={category}
              className="rounded-full bg-pastel-pink px-4 py-2 text-sm font-medium"
            >
              {category}
            </span>
          ))}
        </div>
      )
    }

    return (
      <Typography className="text-sm text-party-gray">
        {analyticsSection.customerInsights.partyPreferences.emptyMessage}
      </Typography>
    )
  }

  // Render customer insights UI
  if (role === USER_ROLE.CUSTOMER) {
    return (
      <div className="space-y-6 pb-4">
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOMER_INSIGHTS_STATS.map((stat) => {
            const Icon = stat.icon
            const value = customerInsightsStats?.[stat.id] ?? stat.value
            return (
              <OverviewStatCard
                key={stat.id}
                label={CUSTOMER_INSIGHT_LABELS[stat.id]}
                value={value}
                helperText={CUSTOMER_INSIGHT_HELPERS[stat.id]}
                icon={<Icon className="size-4 md:size-5" />}
                className="border border-gray-200"
                isLoading={isLoading}
              />
            )
          })}
        </section>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm">
          <Typography
            variant="title"
            className="mb-4 font-semibold text-party-charcoal"
          >
            {analyticsSection.customerInsights.partyPreferences.title}
          </Typography>
          {renderPreferredCategories()}
        </div>
      </div>
    )
  }

  // Render vendor analytics UI
  return (
    <div className="space-y-6 pb-4">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VENDOR_ANALYTICS_STAT_CONFIG(analyticsSection).map((stat) => {
          const Icon = stat.icon
          const statData = DASHBOARD_ANALYTICS_STATS(vendorAnalyticsStats).find(
            (s) => s.id === stat.id
          )
          return (
            <OverviewStatCard
              key={stat.id}
              label={stat.label}
              value={statData?.value ?? '0'}
              helperText={stat.helperText}
              icon={<Icon className="size-4 md:size-5" />}
              className="border border-gray-200"
              isLoading={isLoading}
            />
          )
        })}
      </section>

      <OverviewPanelCard
        title={analyticsSection.monthlyPerformance.title}
        titleVariant="title"
        isLoading={isLoading}
        items={monthlyPerformanceItems ?? undefined}
        listClassName="space-y-4"
        itemClassName="p-5"
        bodyClassName="mt-6"
        emptyHeading={analyticsSection.monthlyPerformance.emptyHeading}
        emptyDescription={analyticsSection.monthlyPerformance.emptyDescription}
        renderItemRight={(item) => (
          <div className="text-right">
            <Typography className="font-semibold text-party-charcoal">
              {item.revenue}
            </Typography>
            <Typography className="text-sm text-party-gray">
              {analyticsSection.monthlyPerformance.rightLabel}
            </Typography>
          </div>
        )}
      />
    </div>
  )
}

export default AnalyticsSection
