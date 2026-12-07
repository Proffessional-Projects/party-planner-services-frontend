import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Menu, ShoppingBag, X } from 'lucide-react'

import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
import UnreadBadge from '@/components/core/UnreadBadge'
import { UserMenuDropdown } from '@/components/fields/UserMenuDropdown'
import Logo from '@/components/Logo'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { AuthModal } from '@/module/auth/components/AuthModal'
import { useAuthStore } from '@/module/auth/store'
import CartBottomSheet from '@/module/cart/components/CartBottomSheet'
import { useCartCount } from '@/module/cart/hooks'
import { USER_ROLE } from '@/module/common/constants/common'
import { FOLDER_NAME } from '@/module/media/constant'
import { useFileDownloadUrl } from '@/module/media/hooks'
import { MESSAGE_SOCKET_EVENT } from '@/module/messages/constants'
import { useUnreadMessagesCount } from '@/module/messages/hooks'
import { useUnreadNotificationsCount } from '@/module/notifications/hooks'
import { ROUTES } from '@/routes'

import {
  MOBILE_NAV_LINKS,
  NAVIGATION_ITEMS,
  USER_MENU_TEMPLATE
} from './constant'
import MobileMenu from './MobileMenu'

const { common } = strings

type MobileLinkWithExtras = (typeof MOBILE_NAV_LINKS)[number] & {
  to?: string
  badge?: number
  prefetch?: () => void
}

const Header = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const { data: unreadCountResp } = useUnreadNotificationsCount()
  const unreadCount = unreadCountResp?.data?.unreadCount ?? 0

  const { data: unreadMessagesCountResp, refetch: refetchUnreadMessages } =
    useUnreadMessagesCount()

  const isCustomer = user && user?.role === USER_ROLE.CUSTOMER
  const { data: cartCountResp } = useCartCount(!!isCustomer)
  const cartCount = cartCountResp?.data?.count ?? 0

  // Handle avatar: can be string (URL) or object (MediaFile)
  const avatarMediaFile =
    user?.avatar && typeof user.avatar === 'object' && 'fileName' in user.avatar
      ? {
          fileName: (user.avatar as { fileName: string }).fileName,
          folderName:
            ((user.avatar as { folderName?: string })
              .folderName as FOLDER_NAME) || FOLDER_NAME.PROFILE
        }
      : null

  const { data: avatarDownloadUrl } = useFileDownloadUrl(
    avatarMediaFile,
    !!avatarMediaFile
  )

  // Use avatar URL if available, otherwise fall back to string avatar or undefined
  const avatarSrc =
    avatarDownloadUrl?.url ||
    (typeof user?.avatar === 'string' ? user.avatar : undefined)

  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)

  const navItems = useMemo(
    () =>
      NAVIGATION_ITEMS.filter((item) => {
        if (item.hideWhenAuthenticated && user) return false
        if (item.requiresAuth && !user) return false
        return true
      }),
    [user]
  )

  const mobileLinks = useMemo(() => {
    const role = user?.role

    const badgeCounts: Record<'messages', number> = {
      messages: unreadMessagesCountResp?.data?.totalUnreadMessagesCount ?? 0
    }

    return MOBILE_NAV_LINKS.reduce<MobileLinkWithExtras[]>((acc, link) => {
      if (link.requiresAuth && !user) return acc

      if (link.hideWhenAuthenticated && user) return acc

      if (link.action === 'signIn' && user) return acc

      if (link.allowedRoles && (!role || !link.allowedRoles.includes(role))) {
        return acc
      }

      if (
        role === USER_ROLE.ADMIN &&
        (link.key === 'favorites' || link.key === 'messages')
      ) {
        return acc
      }

      let badge = 0

      if (link.badgeKey === 'messages') {
        badge = badgeCounts.messages
      }
      // Note: favorites badge removed - no static count shown

      acc.push({
        ...link,
        to: link.getPath ? link.getPath(role) : link.path,
        badge
      })

      return acc
    }, [])
  }, [user, unreadMessagesCountResp])

  const userMenuItems = useMemo(() => {
    if (!user) return []

    // Filter out dashboard from desktop menu (it's shown in mobile menu)
    return USER_MENU_TEMPLATE.filter((item) => {
      // Hide dashboard (already handled)
      if (item.key === 'dashboard') return false

      // Hide messages for admin
      if (item.key === 'messages' && user.role === USER_ROLE.ADMIN) {
        return false
      }

      return true
    }).map((item) => {
      const IconComponent = item.icon
      const renderedIcon = IconComponent ? (
        <IconComponent className="size-4" />
      ) : undefined

      if (item.action === 'signOut')
        return {
          ...item,
          icon: renderedIcon,
          onClick: () => logout()
        }

      let badge: number | undefined
      if (item.key === 'messages') {
        badge = unreadMessagesCountResp?.data?.totalUnreadMessagesCount ?? 0
      }

      return {
        ...item,
        icon: renderedIcon,
        path: item.dynamicPath === 'dashboard' ? ROUTES.DASHBOARD : item.path,
        badge: badge && badge > 0 ? badge : undefined
      }
    })
  }, [user, logout, unreadMessagesCountResp])

  const toggleMenu = () => setIsMenuOpen((prev) => !prev)

  const closeMenu = () => setIsMenuOpen(false)

  // Listen for real-time message updates to refresh unread count
  useEffect(() => {
    if (!user) return

    const handleMessages = () => {
      refetchUnreadMessages()
    }

    console.warn('🎧 Header: Setting up socket listeners for user:', user._id)

    window.addEventListener(
      MESSAGE_SOCKET_EVENT.MESSAGE_RECEIVED,
      handleMessages
    )
    window.addEventListener('socket:messages-read', handleMessages)
    window.addEventListener(MESSAGE_SOCKET_EVENT.ROOM_UPDATED, handleMessages)

    return () => {
      window.removeEventListener(
        MESSAGE_SOCKET_EVENT.MESSAGE_RECEIVED,
        handleMessages
      )
      window.removeEventListener('socket:messages-read', handleMessages)
      window.removeEventListener(
        MESSAGE_SOCKET_EVENT.ROOM_UPDATED,
        handleMessages
      )
    }
  }, [user, refetchUnreadMessages])

  return (
    <header className="glass-nav sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link to={ROUTES.HOME} className="flex items-center gap-2">
              <Logo />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={
                  item.getPath
                    ? item.getPath(user?.role ?? undefined)
                    : item.path
                }
                onMouseEnter={undefined} // TODO: Update it with actual value during integration
                className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary xl:text-base"
              >
                {item.icon && <item.icon className="size-4" />}
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            {isCustomer && (
              <button
                type="button"
                aria-label="Cart"
                onClick={() => setIsCartOpen(true)}
                className="relative mt-1 rounded-full p-2 transition hover:bg-neutral-100"
              >
                <ShoppingBag className="size-6 text-neutral-700" />
                {cartCount > 0 && (
                  <UnreadBadge
                    count={cartCount}
                    className="absolute -right-1 -top-1"
                  />
                )}
              </button>
            )}

            {/* Notifications */}
            {user ? (
              <button
                type="button"
                onClick={() => navigate(ROUTES.NOTIFICATIONS)}
                aria-label="Notifications"
                className="relative mt-1 rounded-full p-2 transition hover:bg-neutral-100"
              >
                <Bell className="size-6 text-neutral-700" />
                {unreadCount > 0 && (
                  <UnreadBadge
                    count={unreadCount}
                    className="absolute -top-1"
                  />
                )}
              </button>
            ) : null}

            {/* Desktop User Menu */}
            {user && (
              <div className="hidden md:block">
                <UserMenuDropdown
                  trigger={
                    <Button variant="ghost" size="icon">
                      <ProfileAvatar
                        src={avatarSrc}
                        name={user?.name}
                        containerClassName="!flex-row items-center [&>p]:hidden"
                        showName={false}
                      />
                    </Button>
                  }
                  items={userMenuItems}
                  header={
                    <div className="pb-4">
                      <Typography
                        variant="extraSmall"
                        className="break-all font-medium"
                      >
                        {user?.name ?? common.user}
                      </Typography>
                      <Typography
                        variant="extraSmall"
                        className="break-all text-muted-foreground"
                      >
                        {user.email}
                      </Typography>
                    </div>
                  }
                />
              </div>
            )}

            {/* Desktop Sign In */}
            {!user && (
              <Button
                variant="gradient"
                className="hidden md:block"
                onClick={() => {
                  setIsAuthOpen(true)
                  closeMenu()
                }}
              >
                {common.signIn}
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={toggleMenu}
            >
              {isMenuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        <MobileMenu
          isOpen={isMenuOpen}
          onClose={closeMenu}
          links={mobileLinks}
          profile={user}
          onSignOut={() => {
            logout()
            closeMenu()
          }}
          onOpenAuth={() => {
            setIsAuthOpen(true)
            closeMenu()
          }}
          // onOpenCart={() => {
          //   setIsCartOpen(true)
          //   closeMenu()
          // }}
        />

        <AuthModal open={isAuthOpen} onOpenChange={setIsAuthOpen} />
        <CartBottomSheet
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          enabled={!!isCustomer}
        />
      </div>
    </header>
  )
}

export default Header
