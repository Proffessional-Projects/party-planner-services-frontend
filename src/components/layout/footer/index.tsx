import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'

import Typography from '@/components/core/Typography'
import {
  CONTACT_ITEMS,
  QUICK_LINKS,
  SUPPORT_LINKS
} from '@/components/layout/header/constant'
import Logo from '@/components/Logo'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { buildGmailComposeUrl } from '@/module/common/utils/email'
import { ROUTES } from '@/routes'

const { common } = strings

const LINK_CLASS =
  'text-sm text-primary-foreground/80 transition-colors hover:text-primary-foreground'

function NavColumn({
  title,
  links
}: {
  title: string
  links: readonly { to: string; label: string }[]
}) {
  return (
    <div className="space-y-4">
      <Typography
        variant="subtitle"
        className="font-poppins font-semibold text-primary-foreground"
      >
        {title}
      </Typography>
      <ul className="space-y-2">
        {links.map(({ to, label }) => (
          <li key={label}>
            <Link to={to} className={LINK_CLASS}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {/* Brand */}
          <div className="space-y-4 md:col-span-2 lg:col-span-1">
            <Link to={ROUTES.HOME}>
              <Logo showBeta={false} logoClassName="text-white" />
            </Link>

            <Typography
              variant="extraSmall"
              className="leading-relaxed text-primary-foreground/80"
            >
              {`Transform your celebrations with PartyGo - your trusted marketplace for party essentials, connecting you with verified vendors for unforgettable events.`}
            </Typography>
            {CONTACT_ITEMS.filter((item) => item.href).map(
              ({ Icon, content }) => {
                const composeUrl = buildGmailComposeUrl({
                  to: content,
                  subject: '',
                  body: ''
                })
                return (
                  <div key={content} className="flex items-center space-x-3">
                    <Icon className="size-4 shrink-0 text-primary-foreground/60" />
                    <a
                      href={composeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        'text-sm text-primary-foreground/80 underline underline-offset-2',
                        LINK_CLASS
                      )}
                      onClick={(e) => {
                        e.preventDefault()
                        window.open(composeUrl, '_blank')
                      }}
                    >
                      {content}
                    </a>
                  </div>
                )
              }
            )}
          </div>

          <NavColumn title="Quick Links" links={QUICK_LINKS} />
          <NavColumn title="Support" links={SUPPORT_LINKS} />
        </div>

        {/* Bottom */}
        <div className="mt-8 flex flex-col items-center justify-between border-t border-primary-foreground/20 pt-8 md:flex-row">
          <Typography
            variant="extraSmall"
            className="text-primary-foreground/60"
          >
            © {new Date().getFullYear()} {common.allRightsReserved}
          </Typography>
          <Typography
            variant="extraSmall"
            className="mt-4 flex items-center text-primary-foreground/60 md:mt-0"
          >
            {common.madeWith} <Heart className="mx-1 size-4 text-secondary" />{' '}
            {common.forPartyPlannersEverywhere}
          </Typography>
        </div>
      </div>
    </footer>
  )
}
