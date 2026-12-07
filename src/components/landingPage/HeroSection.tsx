import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'

import heroImage from '@/assets/partygo-hero.png'
import Typography from '@/components/core/Typography'
import { FormFieldRenderer } from '@/components/fields/FormFieldRenderer'
import { GlassCard } from '@/components/glass-card'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'

import {
  getHeroSearchFieldConfigs,
  HERO_BENEFITS,
  HERO_FLOATING_ELEMENTS,
  HERO_LISTING_TYPE_KEY,
  HERO_LOCATION_KEY,
  HERO_QUERY_KEY,
  type HeroSearchFormValues
} from '../../module/common/constants/landingPage'

const { hero, common } = strings

interface HeroSectionProps {
  onBecomeVendorClick?: () => void
}

export default function HeroSection({ onBecomeVendorClick }: HeroSectionProps) {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<HeroSearchFormValues>({
    defaultValues: {
      search: '',
      location: {},
      listingType: undefined
    }
  })

  const onSearchSubmit = (values: HeroSearchFormValues) => {
    const params = new URLSearchParams()
    if (values.search) params.set(HERO_QUERY_KEY, values.search)
    if (values.location?.address)
      params.set(HERO_LOCATION_KEY, values.location.address)
    if (values.listingType)
      params.set(HERO_LISTING_TYPE_KEY, values.listingType)
    const query = params.toString()
    navigate(`/browse${query ? `?${query}` : ''}`)
  }

  const heroSearchFields = getHeroSearchFieldConfigs(
    hero.searchPlaceholder,
    hero.locationPlaceholder
  )

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden py-16">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt={hero.imageAlt}
          className="size-full object-cover object-[center_40%] filter md:object-center"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
        {/* Glass Layer Covering Image */}
        <div className="pointer-events-none absolute inset-0 z-[5] border border-white/20 bg-gradient-to-b from-white/15 via-white/10 to-white/5 backdrop-blur-[4px] backdrop-saturate-100" />
        <div className="absolute inset-0 bg-gradient-to-t from-pastel-pink/35 via-pastel-lavender/25 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="container relative z-10 mx-auto px-4 text-center">
        <div className="mx-auto max-w-4xl space-y-8">
          {/* Headline */}
          <div className="animate-fade-in space-y-5">
            <div className="flex flex-col items-center justify-center gap-2">
              <Typography className="gap-3 font-poppins text-4xl font-bold leading-tight text-foreground md:text-6xl lg:text-7xl">
                {hero.makeEvery}
                <span className="block text-pastel-blue-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
                  {hero.celebration}
                </span>
              </Typography>
              <Typography className="font-poppins text-4xl font-bold leading-tight text-foreground md:text-6xl lg:text-7xl">
                {hero.unforgettable}
              </Typography>
            </div>

            <Typography className="mx-auto max-w-3xl font-inter text-xl leading-relaxed text-black md:text-2xl">
              {hero.heroDescription}
            </Typography>
          </div>

          <div className="space-y-5">
            {/* Search Bar */}
            <GlassCard
              variant="white"
              className="animate-scale-in rounded-2xl p-6 md:p-8"
            >
              <form
                onSubmit={handleSubmit(onSearchSubmit)}
                className="grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-2"
              >
                {heroSearchFields.map((config) => (
                  <div key={String(config.name)}>
                    <FormFieldRenderer<HeroSearchFormValues>
                      config={config}
                      control={control}
                      errors={errors}
                      fullSpanClassName="md:col-span-1"
                    />
                  </div>
                ))}
                <Button
                  type="submit"
                  variant="gradient"
                  className="font-poppins"
                >
                  {hero.browseInventory}
                </Button>
              </form>
            </GlassCard>

            {/* Benefits */}
            <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-3">
              {HERO_BENEFITS.map((benefit) => {
                const IconComponent = benefit.icon
                return (
                  <GlassCard
                    key={benefit.title}
                    variant="white"
                    className="rounded-xl p-6"
                  >
                    <div className="flex items-start gap-3 text-left">
                      <IconComponent
                        className="size-6 text-primary"
                        aria-hidden="true"
                      />
                      <div>
                        <Typography
                          variant="extraSmall"
                          className="font-poppins font-semibold text-foreground"
                        >
                          {benefit.title}
                        </Typography>
                        <Typography
                          variant="extraSmall"
                          className="text-muted-foreground"
                        >
                          {benefit.description}
                        </Typography>
                      </div>
                    </div>
                  </GlassCard>
                )
              })}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              variant="gradient"
              size="lg"
              className="w-full font-poppins font-semibold sm:w-fit"
              onClick={() => navigate('/browse')}
            >
              {hero.startPlanning}
            </Button>
            {user?.role !== USER_ROLE.VENDOR && (
              <Button
                size="lg"
                className="w-full font-poppins sm:w-fit"
                onClick={onBecomeVendorClick}
              >
                {common.becomeVendor}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Floating Elements */}
      {HERO_FLOATING_ELEMENTS.map((element, index) => (
        <div
          key={index}
          className={`absolute ${element.position} animate-float`}
          style={element.delay ? { animationDelay: element.delay } : undefined}
        >
          <div
            className={`${element.size} ${element.color} rounded-full blur-xl`}
          ></div>
        </div>
      ))}
    </section>
  )
}
