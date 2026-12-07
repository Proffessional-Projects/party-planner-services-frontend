import { useNavigate } from 'react-router-dom'

import Typography from '@/components/core/Typography'
import { GlassCard } from '@/components/glass-card'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { FAQS } from '@/module/common/constants/landingPage'
import { ROUTES } from '@/routes'

import { InfoAccordion } from './InfoAccordion'

const { faq: faqStrings } = strings

export default function FAQSection() {
  const navigate = useNavigate()
  return (
    <section className="bg-gradient-to-b from-white to-muted/30 py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <Typography
            variant="heading"
            className="mb-4 font-poppins font-bold text-primary"
          >
            {faqStrings.title}{' '}
            <span className="block bg-gradient-to-r from-pastel-pink to-pastel-blue bg-clip-text text-transparent">
              {faqStrings.titleHighlight}
            </span>
          </Typography>
          <Typography className="mx-auto max-w-2xl text-muted-foreground">
            {faqStrings.description}
          </Typography>
        </div>

        {/* FAQ Accordion */}
        <div className="mx-auto max-w-4xl">
          <GlassCard variant="frosted" className="rounded-2xl p-4 md:p-8">
            <InfoAccordion
              items={FAQS.map((faq, index) => ({
                value: `item-${index}`,
                trigger: faq.question,
                content: faq.answer
              }))}
            />
          </GlassCard>
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center">
          <GlassCard
            variant="frosted"
            className="mx-auto max-w-2xl rounded-2xl p-4 md:p-8"
          >
            <Typography
              variant="subtitle"
              className="mb-4 font-poppins font-semibold text-primary"
            >
              {faqStrings.cta.title}
            </Typography>
            <Typography
              variant="extraSmall"
              className="mb-6 text-muted-foreground"
            >
              {faqStrings.cta.description}
            </Typography>

            <Button
              variant="gradient"
              className="font-poppins"
              onClick={() => navigate(ROUTES.CONTACT)}
            >
              {faqStrings.cta.contactSupport}
            </Button>
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
