import type { ComponentType } from 'react'
import {
  BarChart3,
  Facebook,
  Globe,
  Heart,
  HelpCircle,
  Instagram,
  LogIn,
  LogOut,
  type LucideIcon,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Settings,
  Store,
  Twitter
} from 'lucide-react'

import strings from '@/locales/en.json'
import { USER_ROLE } from '@/module/common/constants/common'
import { ROUTES } from '@/routes'

const { common } = strings

export interface NavigationItem {
  path: string
  label: string
  icon?: ComponentType<{ className?: string }>
  requiresAuth?: boolean
  hideWhenAuthenticated?: boolean
  getPath?: (role?: string) => string
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  { path: ROUTES.BROWSE, label: common.browse },
  {
    path: ROUTES.DASHBOARD,
    label: common.dashboard,
    icon: BarChart3,
    requiresAuth: true
  },
  { path: ROUTES.HOW_IT_WORKS, label: common.howItWorks },
  {
    path: ROUTES.BECOME_VENDOR,
    label: common.becomeVendor,
    hideWhenAuthenticated: true
  }
]

export interface UserMenuTemplate {
  key: string
  label?: string
  icon?: LucideIcon
  path?: string
  requiresBadge?: boolean
  isDestructive?: boolean
  action?: 'signOut'
  dynamicPath?: 'dashboard'
}

export const USER_MENU_TEMPLATE: UserMenuTemplate[] = [
  {
    key: 'dashboard',
    label: common.dashboard,
    icon: BarChart3,
    dynamicPath: 'dashboard'
  },
  {
    key: 'messages',
    label: common.messages,
    icon: MessageCircle,
    path: ROUTES.MESSAGES,
    requiresBadge: true
  },
  {
    key: 'settings',
    label: common.settings,
    icon: Settings,
    path: ROUTES.SETTINGS
  },
  {
    key: 'signOut',
    label: common.signOut,
    icon: LogOut,
    action: 'signOut',
    isDestructive: true
  }
]

export interface MobileNavLink {
  key: string
  label: string
  icon?: LucideIcon
  path?: string
  getPath?: (role?: string) => string
  requiresAuth?: boolean
  hideWhenAuthenticated?: boolean
  badgeKey?: 'messages' | 'favorites'
  action?: 'signIn'
  allowedRoles?: USER_ROLE[]
}

export const MOBILE_NAV_LINKS: MobileNavLink[] = [
  {
    key: 'dashboard',
    label: common.dashboard,
    icon: BarChart3,
    path: ROUTES.DASHBOARD,
    requiresAuth: true
  },
  {
    key: 'settings',
    label: common.settings,
    icon: Settings,
    path: ROUTES.SETTINGS,
    requiresAuth: true
  },
  {
    key: 'messages',
    label: common.messages,
    icon: MessageCircle,
    path: ROUTES.MESSAGES,
    badgeKey: 'messages',
    requiresAuth: true
  },
  {
    key: 'favorites',
    label: common.favorites,
    icon: Heart,
    path: ROUTES.DASHBOARD_FAVORITES,
    badgeKey: 'favorites',
    requiresAuth: true
  },
  {
    key: 'browse',
    label: common.browse,
    icon: Globe,
    path: ROUTES.BROWSE
  },
  {
    key: 'howItWorks',
    label: common.howItWorks,
    icon: HelpCircle,
    path: ROUTES.HOW_IT_WORKS
  },
  {
    key: 'becomeVendor',
    label: common.becomeVendor,
    icon: Store,
    path: ROUTES.BECOME_VENDOR,
    hideWhenAuthenticated: true
  },
  {
    key: 'signIn',
    label: common.signIn,
    icon: LogIn,
    action: 'signIn'
  }
]

export const QUICK_LINKS = [
  { to: ROUTES.BROWSE, label: common.browseVendors },
  { to: ROUTES.HOW_IT_WORKS, label: common.howItWorks },
  { to: ROUTES.BECOME_VENDOR, label: common.becomeVendor }
]

export const SUPPORT_LINKS = [
  { to: ROUTES.CONTACT, label: common.helpCenter },
  { to: ROUTES.SAFETY, label: common.safetyGuidelines },
  { to: ROUTES.TERMS, label: common.termsOfService },
  { to: ROUTES.PRIVACY, label: common.privacyPolicy }
]

export const SOCIAL_LINKS: { href: string; Icon: LucideIcon }[] = [
  { href: '#', Icon: Facebook },
  { href: '#', Icon: Instagram },
  { href: '#', Icon: Twitter }
]

export const CONTACT_ITEMS: {
  Icon: LucideIcon
  content: string
  href?: string
}[] = [
  {
    Icon: Mail,
    content: 'support@partygo.app',
    href: 'mailto:support@partygo.app'
  },
  { Icon: Phone, content: '1-800-PARTYGO' },
  { Icon: MapPin, content: 'Available Nationwide' }
]
