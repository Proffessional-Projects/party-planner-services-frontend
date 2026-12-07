import Typography from '@/components/core/Typography'
import { InfoAccordion } from '@/components/landingPage/InfoAccordion'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { buildGmailComposeUrl } from '@/module/common/utils/email'

const { common, safetyGuidelinesPage } = strings

const SafetyGuidelinesPage = () => {
  const { supportEmail } = common
  const pageUrl = typeof window !== 'undefined' ? window.location.href : ''

  const supportComposeUrl = buildGmailComposeUrl({
    to: supportEmail,
    subject: safetyGuidelinesPage.helpCta.mailtoSubject,
    body: `Page: ${pageUrl}\n\n`
  })

  const { sections } = safetyGuidelinesPage
  const accordionItems = [
    {
      value: 'beforeBooking',
      trigger: sections.beforeBooking.title,
      content: (
        <ul className="space-y-2">
          {sections.beforeBooking.items.map((item) => (
            <li key={item} className="text-sm text-muted-foreground">
              <Typography variant="extraSmall" className="inline">
                • {item}
              </Typography>
            </li>
          ))}
        </ul>
      )
    },
    {
      value: 'duringBooking',
      trigger: sections.duringBooking.title,
      content: (
        <ul className="space-y-2">
          {sections.duringBooking.items.map((item) => (
            <li key={item} className="text-sm text-muted-foreground">
              <Typography variant="extraSmall" className="inline">
                • {item}
              </Typography>
            </li>
          ))}
        </ul>
      )
    },
    {
      value: 'dayOfEvent',
      trigger: sections.dayOfEvent.title,
      content: (
        <ul className="space-y-2">
          {sections.dayOfEvent.items.map((item) => (
            <li key={item} className="text-sm text-muted-foreground">
              <Typography variant="extraSmall" className="inline">
                • {item}
              </Typography>
            </li>
          ))}
        </ul>
      )
    },
    {
      value: 'issues',
      trigger: sections.issues.title,
      content: (
        <ul className="space-y-2">
          {sections.issues.items.map((item) => (
            <li key={item} className="text-sm text-muted-foreground">
              <Typography variant="extraSmall" className="inline">
                • {item}
              </Typography>
            </li>
          ))}
        </ul>
      )
    }
  ]

  return (
    <main id="main-content" className="container mx-auto px-4 py-10">
      <header className="mb-8 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Typography
            variant="heading"
            className="tracking-tight text-foreground md:text-4xl"
          >
            {safetyGuidelinesPage.header.title}
          </Typography>
        </div>
        <Typography className="text-muted-foreground">
          {safetyGuidelinesPage.header.description}
        </Typography>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border bg-card/50">
            <InfoAccordion
              items={accordionItems}
              className="w-full space-y-3"
              itemClassName="rounded-lg border border-border/60 bg-transparent px-4 backdrop-blur-0 md:px-6"
              triggerClassName="py-4 text-left font-semibold text-foreground hover:no-underline"
              contentClassName="pb-4 font-inter leading-relaxed "
            />
          </div>

          <div className="mt-6 rounded-xl border bg-muted p-4">
            <Typography variant="subtitle" className="text-foreground">
              {safetyGuidelinesPage.helpCta.title}
            </Typography>
            <Typography className="mt-1 text-muted-foreground">
              {safetyGuidelinesPage.helpCta.description}
            </Typography>
            <div className="mt-4">
              <Button onClick={() => window.open(supportComposeUrl, '_blank')}>
                {safetyGuidelinesPage.helpCta.button}
              </Button>
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-xl border bg-card/50 p-6 lg:col-span-1">
          <Typography variant="title" className="mb-3 text-foreground">
            {safetyGuidelinesPage.intro.title}
          </Typography>
          <ul className="space-y-2">
            {safetyGuidelinesPage.intro.items.map((item) => (
              <li key={item} className="text-sm text-muted-foreground">
                <Typography variant="extraSmall" className="inline">
                  • {item}
                </Typography>
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </main>
  )
}

export default SafetyGuidelinesPage
