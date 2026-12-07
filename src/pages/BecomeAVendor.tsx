import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, CheckCircle2, type LucideIcon } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { GlassCard } from '@/components/glass-card'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { AuthModal } from '@/module/auth/components/AuthModal'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import {
  BECOME_VENDOR_ACTION_BUTTON_ICONS,
  BECOME_VENDOR_ACTION_BUTTON_ORDER,
  BECOME_VENDOR_ACTION_BUTTON_VARIANTS,
  BECOME_VENDOR_FEATURE_CARD_CONFIG,
  type BecomeVendorActionButtonKey,
  type FeatureCardData
} from '@/module/common/constants/landingPage'
import { ROUTES } from '@/routes'

const { becomeAVendor } = strings

function FeatureCard({
  icon: Icon,
  title,
  items,
  listType = 'disc'
}: FeatureCardData & { icon: LucideIcon }) {
  const ListTag = listType === 'decimal' ? 'ol' : 'ul'
  const listClassName =
    listType === 'decimal'
      ? 'list-decimal space-y-2 pl-5'
      : 'list-disc space-y-2 pl-5'

  return (
    <GlassCard variant="frosted" className="rounded-xl p-4 lg:p-6">
      <div className="mb-4 flex items-center gap-2">
        <Icon className="size-5 shrink-0 text-primary" />
        <Typography
          variant="subtitle"
          className="font-semibold text-foreground"
        >
          {title}
        </Typography>
      </div>
      <ListTag className={listClassName}>
        {items.map((item, i) => (
          <li key={i}>
            <Typography variant="extraSmall" className="text-muted-foreground">
              {item}
            </Typography>
          </li>
        ))}
      </ListTag>
    </GlassCard>
  )
}

interface ActionButtonItem {
  key: BecomeVendorActionButtonKey
  label: string
  variant: 'gradient' | 'outline' | 'default'
  icon: LucideIcon | undefined
  onClick: () => void
}

function ActionCard({ buttons }: { buttons: ActionButtonItem[] }) {
  return (
    <GlassCard variant="frosted" className="rounded-xl p-4 lg:p-6">
      <div className="mb-4 flex items-center gap-2">
        <CheckCircle2 className="size-5 shrink-0 text-primary" />
        <Typography
          variant="subtitle"
          className="font-semibold text-foreground"
        >
          {becomeAVendor.actionCard.title}
        </Typography>
      </div>
      <div className="space-y-3">
        {buttons.map(({ key, label, variant, icon: Icon, onClick }) => (
          <Button
            key={key}
            type="button"
            variant={variant}
            size="sm"
            className="w-full rounded-xl"
            onClick={onClick}
          >
            <span className="flex items-center justify-center gap-2">
              {Icon && <Icon className="size-4" />}
              {label}
            </span>
          </Button>
        ))}
      </div>
    </GlassCard>
  )
}

function TestimonialCard() {
  const { title, quote } = becomeAVendor.testimonial

  return (
    <GlassCard variant="frosted" className="rounded-xl p-4 lg:p-6">
      <div className="mb-4 flex items-center gap-2">
        <CalendarDays className="size-5 shrink-0 text-primary" />
        <Typography
          variant="subtitle"
          className="font-semibold text-foreground"
        >
          {title}
        </Typography>
      </div>
      <Typography variant="extraSmall" className="text-muted-foreground">
        &ldquo;{quote}&rdquo;
      </Typography>
    </GlassCard>
  )
}

const BecomeAVendor = () => {
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const role = user?.role
  const isVendor = role === USER_ROLE.VENDOR
  const isCustomer = role === USER_ROLE.CUSTOMER

  const showCustomerToast = () => {
    toast.success(becomeAVendor.customerLogoutToast)
  }

  const actionButtons = useMemo((): ActionButtonItem[] => {
    const items: ActionButtonItem[] = []
    for (const key of BECOME_VENDOR_ACTION_BUTTON_ORDER) {
      if (isVendor) {
        if (key === 'signUp') continue
        if (key === 'createListing') {
          items.push({
            key,
            label: becomeAVendor.actionButtons[key],
            variant: BECOME_VENDOR_ACTION_BUTTON_VARIANTS[key],
            icon: BECOME_VENDOR_ACTION_BUTTON_ICONS[key],
            onClick: () => navigate(ROUTES.DASHBOARD_LISTINGS)
          })
          continue
        }
        if (key === 'talkToCustomers') {
          items.push({
            key,
            label: becomeAVendor.actionButtons[key],
            variant: BECOME_VENDOR_ACTION_BUTTON_VARIANTS[key],
            icon: BECOME_VENDOR_ACTION_BUTTON_ICONS[key],
            onClick: () => navigate(ROUTES.MESSAGES)
          })
          continue
        }
      }
      if (isCustomer) {
        if (key === 'talkToCustomers') continue
        if (key === 'createListing' || key === 'signUp') {
          items.push({
            key,
            label: becomeAVendor.actionButtons[key],
            variant: BECOME_VENDOR_ACTION_BUTTON_VARIANTS[key],
            icon: BECOME_VENDOR_ACTION_BUTTON_ICONS[key],
            onClick: showCustomerToast
          })
          continue
        }
      }
      items.push({
        key,
        label: becomeAVendor.actionButtons[key],
        variant: BECOME_VENDOR_ACTION_BUTTON_VARIANTS[key],
        icon: BECOME_VENDOR_ACTION_BUTTON_ICONS[key],
        onClick: () => setIsAuthOpen(true)
      })
    }
    return items
  }, [isVendor, isCustomer, navigate])

  return (
    <div className="space-y-12 py-10">
      <header className="container mx-auto px-4 text-center">
        <Typography variant="heading" className="mb-4 text-foreground">
          {becomeAVendor.header.title}
        </Typography>
        <Typography className="mx-auto max-w-2xl text-muted-foreground">
          {becomeAVendor.header.description}
        </Typography>
      </header>

      <section className="container mx-auto grid gap-3 px-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {BECOME_VENDOR_FEATURE_CARD_CONFIG.map(({ key, icon }) => {
          const card = becomeAVendor.featureCards[key]
          return (
            <FeatureCard
              key={key}
              icon={icon}
              title={card.title}
              items={card.items}
              listType={card.listType as 'disc' | 'decimal'}
            />
          )
        })}
        <ActionCard buttons={actionButtons} />
      </section>

      <section className="container mx-auto px-4 pb-16">
        <TestimonialCard />
      </section>

      <AuthModal
        open={isAuthOpen}
        onOpenChange={setIsAuthOpen}
        defaultRole={USER_ROLE.VENDOR}
      />
    </div>
  )
}

export default BecomeAVendor
