import { Link } from 'react-router-dom'
import { LogOut } from 'lucide-react'

import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import type { User } from '@/module/auth/types'
import { useFileDownloadUrl } from '@/module/media/hooks'

import { type MobileNavLink } from './constant'

const { common } = strings

interface MobileMenuLink extends MobileNavLink {
  to?: string
  badge?: number
  prefetch?: () => void
}

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
  links: MobileMenuLink[]
  profile: User | null
  onSignOut: () => void
  onOpenAuth: () => void
  //   onOpenCart: () => void
}

const MobileMenu = ({
  isOpen,
  onClose,
  links,
  profile,
  onSignOut,
  onOpenAuth
  //   onOpenCart
}: MobileMenuProps) => {
  const { data: avatarDownloadUrl } = useFileDownloadUrl(
    profile?.avatar ?? null,
    !!profile?.avatar
  )

  // Determine avatar source URL
  const avatarSrc = profile?.avatar ? avatarDownloadUrl?.url : undefined

  if (!isOpen) return null

  return (
    <div className="absolute inset-x-0 top-full z-40 md:hidden">
      <div className="glass-nav rounded-b-xl px-6 pb-6 pt-2">
        <nav className="flex flex-col space-y-4">
          {profile && (
            <div className="flex items-center justify-start gap-3 rounded-xl bg-pastel-blue p-2">
              <ProfileAvatar
                src={avatarSrc}
                name={profile?.name}
                subtitle={profile.email}
              />
            </div>
          )}

          {links.map((link) => {
            if (!link.to) return null

            const IconComponent = link.icon

            return (
              <Link
                key={link.key}
                to={link.to}
                onClick={onClose}
                onMouseEnter={link.prefetch}
                onFocus={link.prefetch}
                onTouchStart={link.prefetch}
                className="flex items-center justify-between text-sm font-medium text-foreground hover:text-primary"
              >
                <Typography className="flex items-center gap-2">
                  {IconComponent && <IconComponent className="size-4" />}
                  {link.label}
                </Typography>

                {link.badge !== undefined && link.badge > 0 && (
                  <span className="flex size-5 items-center justify-center rounded-full bg-secondary text-xs text-primary">
                    {link.badge}
                  </span>
                )}
              </Link>
            )
          })}

          {profile && (
            <Button
              variant="ghost"
              className="h-fit justify-start p-0 text-destructive"
              onClick={onSignOut}
            >
              <LogOut className="mr-2 size-4" />
              {common.signOut}
            </Button>
          )}

          {!profile && (
            <Button
              variant="gradient"
              className="w-full"
              onClick={() => {
                onOpenAuth()
                onClose()
              }}
            >
              {common.signIn}
            </Button>
          )}
        </nav>
      </div>
    </div>
  )
}

export default MobileMenu
