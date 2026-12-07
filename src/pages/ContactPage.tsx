import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { buildGmailComposeUrl } from '@/module/common/utils/email'

const { common, contact } = strings

const SUPPORT_EMAIL = common.supportEmail

const CARD_CLASS = 'rounded-lg border bg-card/50 p-6'
const SECTION_TITLE_CLASS = 'mb-2 font-semibold text-foreground'

const getFeedbackComposeUrl = (): string => {
  const pageUrl = typeof window !== 'undefined' ? window.location.href : ''
  return buildGmailComposeUrl({
    to: SUPPORT_EMAIL,
    subject: contact.feedback.mailtoSubject,
    body: `Page: ${pageUrl}\n\n`
  })
}

interface OtherWayItem {
  prefix: string
  link?: string
}

const getOtherWaysItems = (): OtherWayItem[] => [
  { prefix: contact.otherWays.emailLabel, link: SUPPORT_EMAIL },
  { prefix: contact.otherWays.availability },
  { prefix: contact.otherWays.delayNote }
]

const ContactPage = () => {
  const composeUrl = getFeedbackComposeUrl()
  const otherWaysItems = getOtherWaysItems()

  return (
    <main id="main-content" className="container mx-auto px-4 py-10">
      <header className="mb-8">
        <Typography
          variant="heading"
          className={cn('tracking-tight text-foreground', 'md:text-4xl')}
        >
          {contact.header.title}
        </Typography>
        <Typography className="mt-2 text-muted-foreground">
          {contact.header.description}
        </Typography>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <article className={CARD_CLASS}>
          <Typography variant="title" className={SECTION_TITLE_CLASS}>
            {contact.feedback.title}
          </Typography>
          <Typography className="mb-4 text-sm text-muted-foreground">
            {contact.feedback.description}
          </Typography>
          <a
            href={composeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-md border bg-gradient-to-r from-primary to-secondary px-4 py-2 text-primary-foreground shadow-sm transition-colors"
          >
            <Typography variant="extraSmall" className="font-medium">
              {contact.feedback.button}
            </Typography>
          </a>
        </article>

        <aside className={CARD_CLASS}>
          <Typography variant="title" className={SECTION_TITLE_CLASS}>
            {contact.otherWays.title}
          </Typography>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {otherWaysItems.map((item, index) => (
              <li key={index}>
                <Typography variant="extraSmall" className="inline">
                  • {item.prefix}
                  {item.link ? (
                    <>
                      {' '}
                      <a
                        href={`mailto:${item.link}`}
                        className="underline hover:text-foreground"
                      >
                        {item.link}
                      </a>
                    </>
                  ) : null}
                </Typography>
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </main>
  )
}

export default ContactPage
