import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { GlassCard } from '@/components/glass-card'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import { HOW_IT_WORKS_STEPS } from '@/module/common/constants/landingPage'
import { ROUTES } from '@/routes'

const { howItWorks, common } = strings

interface HowItWorksSectionProps {
  onBecomeVendorClick?: () => void
}

export default function HowItWorksSection({
  onBecomeVendorClick
}: HowItWorksSectionProps) {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  return (
    <section className="bg-gradient-to-b from-muted/30 to-white py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <Typography variant="heading" className="mb-4 text-foreground">
            {howItWorks.title}
            <span className="block bg-gradient-to-r from-pastel-lavender to-pastel-pink bg-clip-text text-transparent">
              {howItWorks.titleHighlight}
            </span>
          </Typography>
          <Typography className="mx-auto max-w-2xl text-muted-foreground">
            {howItWorks.description}
          </Typography>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connection Line - Desktop */}
          <div className="absolute left-1/2 top-16 hidden h-0.5 w-3/4 -translate-x-1/2 transform bg-gradient-to-r from-pastel-pink via-pastel-blue to-pastel-lavender opacity-30 lg:block" />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step, index) => {
              const IconComponent = step.icon
              return (
                <div
                  key={index}
                  className="group relative text-center"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  {/* Step Number - Mobile/Tablet */}
                  <div className="mb-4 text-center lg:hidden">
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-gradient-primary font-poppins text-sm font-bold text-white">
                      {index + 1}
                    </span>
                  </div>

                  {/* Icon Container */}
                  <div className="relative mb-6">
                    <div
                      className={`size-20 bg-gradient-to-br ${step.color} mx-auto flex items-center justify-center rounded-2xl shadow-lg transition-transform duration-300 group-hover:scale-110`}
                    >
                      <IconComponent className="size-10 text-white" />
                    </div>

                    {/* Step Number - Desktop */}
                    {/* <div className="absolute -right-3 -top-3 flex hidden h-8 w-8 items-center justify-center rounded-full bg-gradient-primary lg:block"> */}
                    <div className="absolute -right-3 -top-3 hidden size-8 items-center justify-center rounded-full bg-gradient-primary lg:flex">
                      <span className="font-poppins text-sm font-bold text-white">
                        {index + 1}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-3">
                    <Typography variant="subtitle" className="text-primary">
                      {step.title}
                    </Typography>
                    <Typography
                      variant="extraSmall"
                      className="text-muted-foreground"
                    >
                      {step.description}
                    </Typography>
                  </div>

                  {/* Arrow - Desktop */}
                  {index < HOW_IT_WORKS_STEPS.length - 1 && (
                    <div className="absolute -right-4 top-8 hidden text-pastel-blue opacity-50 lg:block">
                      <ArrowRight className="size-6" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <GlassCard
            variant="frosted"
            className="mx-auto max-w-2xl rounded-2xl p-8"
          >
            <Typography
              variant="subtitle"
              className="mb-4 font-semibold text-primary"
            >
              {howItWorks.cta.title}
            </Typography>
            <Typography
              variant="extraSmall"
              className="mb-6 text-muted-foreground"
            >
              {howItWorks.cta.description}
            </Typography>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Button
                variant="gradient"
                className="font-poppins"
                onClick={() => navigate(ROUTES.BROWSE)}
              >
                {common.findListings}
              </Button>
              {user?.role !== USER_ROLE.VENDOR && (
                <Button
                  variant="outline"
                  className="font-poppins font-semibold"
                  onClick={onBecomeVendorClick}
                >
                  {common.becomeVendor}
                </Button>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
