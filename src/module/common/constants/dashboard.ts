import type { ComponentType, SVGProps } from 'react'
import {
  AlertTriangle,
  BarChart2,
  BookIcon,
  Calendar,
  Heart,
  Home,
  List,
  Mail,
  Shield,
  Users
} from 'lucide-react'

import strings from '@/locales/en.json'
import { USER_ROLE } from '@/module/common/constants/common'
import DisputeManagementSection from '@/pages/dashboard/sections/admin/DisputeManagementSection'
import { ListingManagementSection } from '@/pages/dashboard/sections/admin/ListingManagementSection'
import { UserManagementSection } from '@/pages/dashboard/sections/admin/UserManagementSection'
import { AnalyticsSection } from '@/pages/dashboard/sections/AnalyticsSection'
import { BookingsSection } from '@/pages/dashboard/sections/BookingsSection'
import { CalendarSection } from '@/pages/dashboard/sections/CalendarSection'
import FavoritesSection from '@/pages/dashboard/sections/FavoritesSection'
import ListingsSection from '@/pages/dashboard/sections/ListingsSection'
import MyEventsSection from '@/pages/dashboard/sections/MyEventsSection'
import NewRequestsSection from '@/pages/dashboard/sections/NewRequestsSection'
import { OverviewSection } from '@/pages/dashboard/sections/OverviewSection'
import { ROUTES } from '@/routes'

const { dashboard, common } = strings

export type DashboardTabIcon = ComponentType<SVGProps<SVGSVGElement>>

export type DashboardTabId =
  | 'overview'
  | 'new-requests'
  | 'bookings'
  | 'calendar'
  | 'listings'
  | 'analytics'
  | 'my-events'
  | 'favorites'
  | 'insights'
  | 'users'
  | 'listing-management'
  | 'disputes'

export interface DashboardTab {
  id: DashboardTabId
  label: string
  icon: DashboardTabIcon
  path: string
  component: ComponentType
}

export const VENDOR_DASHBOARD_TABS: DashboardTab[] = [
  {
    id: 'overview',
    label: dashboard.overview,
    icon: Home,
    path: ROUTES.DASHBOARD,
    component: OverviewSection
  },
  {
    id: 'new-requests',
    label: dashboard.newRequests,
    icon: Mail,
    path: ROUTES.DASHBOARD_NEW_REQUESTS,
    component: NewRequestsSection
  },
  {
    id: 'bookings',
    label: dashboard.bookings,
    icon: BookIcon,
    path: ROUTES.DASHBOARD_BOOKINGS,
    component: BookingsSection
  },
  {
    id: 'calendar',
    label: dashboard.calendar,
    icon: Calendar,
    path: ROUTES.DASHBOARD_CALENDAR,
    component: CalendarSection
  },
  {
    id: 'listings',
    label: dashboard.listings,
    icon: List,
    path: ROUTES.DASHBOARD_LISTINGS,
    component: ListingsSection
  },
  {
    id: 'analytics',
    label: dashboard.analytics,
    icon: BarChart2,
    path: ROUTES.DASHBOARD_ANALYTICS,
    component: AnalyticsSection
  }
]

export const CUSTOMER_DASHBOARD_TABS: DashboardTab[] = [
  {
    id: 'overview',
    label: dashboard.overview,
    icon: Home,
    path: ROUTES.DASHBOARD,
    component: OverviewSection
  },
  {
    id: 'my-events',
    label: dashboard.myEvents,
    icon: Calendar,
    path: ROUTES.DASHBOARD_MY_EVENTS,
    component: MyEventsSection
  },
  {
    id: 'favorites',
    label: common.favorites,
    icon: Heart,
    path: ROUTES.DASHBOARD_FAVORITES,
    component: FavoritesSection
  },
  {
    id: 'insights',
    label: dashboard.insights,
    icon: BarChart2,
    path: ROUTES.DASHBOARD_INSIGHTS,
    component: AnalyticsSection
  }
]

export const ADMIN_DASHBOARD_TABS: DashboardTab[] = [
  {
    id: 'overview',
    label: dashboard.overview,
    icon: Home,
    path: ROUTES.DASHBOARD,
    component: OverviewSection
  },
  {
    id: 'users',
    label: dashboard.userManagement.title,
    icon: Users,
    path: ROUTES.DASHBOARD_USERS,
    component: UserManagementSection
  },
  {
    id: 'listing-management',
    label: dashboard.listingManagement.title,
    icon: Shield,
    path: ROUTES.DASHBOARD_LISTING_MANAGEMENT,
    component: ListingManagementSection
  },
  {
    id: 'disputes',
    label: dashboard.disputeManagement,
    icon: AlertTriangle,
    path: ROUTES.DASHBOARD_DISPUTES,
    component: DisputeManagementSection
  }
]

export const getDashboardTabsForRole = (
  role?: USER_ROLE | null
): DashboardTab[] => {
  if (role === USER_ROLE.CUSTOMER) {
    return CUSTOMER_DASHBOARD_TABS
  }

  if (role === USER_ROLE.ADMIN) {
    return ADMIN_DASHBOARD_TABS
  }

  return VENDOR_DASHBOARD_TABS
}
