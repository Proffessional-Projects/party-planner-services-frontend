import {
  Calendar,
  CalendarDays,
  Clock,
  DollarSign,
  FileText,
  type LucideIcon,
  Star,
  Users
} from 'lucide-react'

import strings from '@/locales/en.json'

import type { AdminDashboardAnalytics } from '../admin/types'

const { stats } = strings.dashboard.adminDashboard

export type DashboardOverviewStatId =
  | 'totalRevenue'
  | 'thisMonth'
  | 'averageRating'
  | 'repeatRate'

export const DASHBOARD_OVERVIEW_STATS: Array<{
  id: DashboardOverviewStatId
  value: string
  icon: LucideIcon
}> = [
  {
    id: 'totalRevenue',
    value: '$3200.00',
    icon: DollarSign
  },
  {
    id: 'thisMonth',
    value: '1',
    icon: CalendarDays
  },
  // {
  //   id: 'averageRating',
  //   value: '0.0',
  //   icon: Star
  // },
  {
    id: 'repeatRate',
    value: '0.0%',
    icon: Users
  }
]

export const DASHBOARD_PENDING_REQUESTS_DUMMY = [
  {
    id: 'pr-1',
    title: 'Chairs Table Setup',
    meta: 'Vendor • 12/17/2025'
  },
  {
    id: 'pr-2',
    title: 'Balloon Arch Setup',
    meta: 'Vendor • 12/18/2025'
  },
  {
    id: 'pr-3',
    title: 'DJ & Sound System',
    meta: 'Vendor • 12/19/2025'
  }
]

export const DASHBOARD_UPCOMING_EVENTS_DUMMY = [
  {
    id: 'ue-1',
    title: 'Chairs Table Setup',
    meta: 'Vendor • 12/25/2025',
    amount: '$20'
  },
  {
    id: 'ue-2',
    title: 'Balloon Arch Setup',
    meta: 'Vendor • 12/26/2025',
    amount: '$45'
  },
  {
    id: 'ue-3',
    title: 'DJ & Sound System',
    meta: 'Vendor • 12/27/2025',
    amount: '$90'
  }
]

export type DashboardAnalyticsStatId =
  | 'totalCustomers'
  | 'repeatCustomers'
  | 'averageClv'
  | 'completedEvents'

export const DASHBOARD_ANALYTICS_STATS = (
  vendorAnalyticsStats: Record<DashboardAnalyticsStatId, string> | null
): Array<{
  id: DashboardAnalyticsStatId
  value: string
  icon: LucideIcon
}> =>
  vendorAnalyticsStats
    ? [
        {
          id: 'totalCustomers',
          value: vendorAnalyticsStats.totalCustomers,
          icon: Users
        },
        {
          id: 'repeatCustomers',
          value: vendorAnalyticsStats.repeatCustomers,
          icon: Star
        },
        {
          id: 'averageClv',
          value: vendorAnalyticsStats.averageClv,
          icon: DollarSign
        },
        {
          id: 'completedEvents',
          value: vendorAnalyticsStats.completedEvents,
          icon: CalendarDays
        }
      ]
    : []

export type VendorAnalyticsStatConfig = {
  id: DashboardAnalyticsStatId
  icon: LucideIcon
  label: string
  helperText: string
}

export const VENDOR_ANALYTICS_STAT_CONFIG = (analyticsSection: {
  stats: {
    totalCustomers: { label: string; helperText: string }
    repeatCustomers: { label: string; helperText: string }
    averageClv: { label: string; helperText: string }
    completedEvents: { label: string; helperText: string }
  }
}): VendorAnalyticsStatConfig[] => [
  {
    id: 'totalCustomers',
    icon: Users,
    label: analyticsSection.stats.totalCustomers.label,
    helperText: analyticsSection.stats.totalCustomers.helperText
  },
  {
    id: 'repeatCustomers',
    icon: Star,
    label: analyticsSection.stats.repeatCustomers.label,
    helperText: analyticsSection.stats.repeatCustomers.helperText
  },
  {
    id: 'averageClv',
    icon: DollarSign,
    label: analyticsSection.stats.averageClv.label,
    helperText: analyticsSection.stats.averageClv.helperText
  },
  {
    id: 'completedEvents',
    icon: CalendarDays,
    label: analyticsSection.stats.completedEvents.label,
    helperText: analyticsSection.stats.completedEvents.helperText
  }
]

export const DASHBOARD_MONTHLY_PERFORMANCE_DUMMY = [
  {
    id: 'mp-2025-11',
    title: 'November 2025',
    meta: '1 bookings • 1 customers',
    revenue: '$3200.00'
  },
  {
    id: 'mp-2025-12',
    title: 'December 2025',
    meta: '2 bookings • 2 customers',
    revenue: '$40.00'
  }
]

export type CustomerInsightsStatId =
  | 'averageBooking'
  | 'totalEvents'
  | 'favouriteServices'

export const CUSTOMER_INSIGHTS_STATS: Array<{
  id: CustomerInsightsStatId
  value: string
  icon: LucideIcon
}> = [
  {
    id: 'averageBooking',
    value: '$0.00',
    icon: DollarSign
  },
  {
    id: 'totalEvents',
    value: '0',
    icon: CalendarDays
  },
  {
    id: 'favouriteServices',
    value: '0',
    icon: Star
  }
]

export type AdminDashboardStatId =
  | 'totalUsers'
  | 'activeListings'
  | 'activeBookings'
  | 'pendingApprovals'
  | 'totalRevenue'

export type AdminDashboardStat = {
  id: AdminDashboardStatId
  label: string
  value: string
  helperText: string
  icon: LucideIcon
}

export const buildAdminDashboardStats = (
  adminDashboard: AdminDashboardAnalytics | null
): AdminDashboardStat[] => {
  if (!adminDashboard) {
    return [
      {
        id: 'totalUsers',
        label: stats.totalUsers.label,
        value: '0',
        helperText: stats.totalUsers.helperText,
        icon: Users
      },
      {
        id: 'activeListings',
        label: stats.activeListings.label,
        value: '0',
        helperText: stats.activeListings.helperText,
        icon: FileText
      },
      {
        id: 'activeBookings',
        label: stats.activeBookings.label,
        value: '0',
        helperText: stats.activeBookings.helperText,
        icon: Calendar
      },
      {
        id: 'pendingApprovals',
        label: stats.pendingApprovals.label,
        value: '0',
        helperText: stats.pendingApprovals.helperText,
        icon: Clock
      },
      {
        id: 'totalRevenue',
        label: stats.totalRevenue.label,
        value: '$0.00',
        helperText: stats.totalRevenue.helperText,
        icon: DollarSign
      }
    ]
  }

  return [
    {
      id: 'totalUsers',
      label: stats.totalUsers.label,
      value: adminDashboard.totalUsers.toLocaleString(),
      helperText: `${adminDashboard.totalCustomers.toLocaleString()} customers, ${adminDashboard.totalVendors.toLocaleString()} vendors`,
      icon: Users
    },
    {
      id: 'activeListings',
      label: stats.activeListings.label,
      value: adminDashboard.activeListings.toLocaleString(),
      helperText: stats.activeListings.helperText,
      icon: FileText
    },
    {
      id: 'activeBookings',
      label: stats.activeBookings.label,
      value: adminDashboard.activeBookings.toLocaleString(),
      helperText: stats.activeBookings.helperText,
      icon: Calendar
    },
    {
      id: 'pendingApprovals',
      label: stats.pendingApprovals.label,
      value: adminDashboard.pendingApprovals.toLocaleString(),
      helperText: `${adminDashboard.pendingVendors.toLocaleString()} vendors, ${adminDashboard.pendingListings.toLocaleString()} listings`,
      icon: Clock
    },
    {
      id: 'totalRevenue',
      label: stats.totalRevenue.label,
      value: `$${adminDashboard.totalRevenue.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
      helperText: stats.totalRevenue.helperText,
      icon: DollarSign
    }
  ]
}
