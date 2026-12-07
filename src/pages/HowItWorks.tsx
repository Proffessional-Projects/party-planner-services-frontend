import Typography from '@/components/core/Typography'
import HowItWorksSection from '@/components/landingPage/HowItWorksSection'
import strings from '@/locales/en.json'

const { common } = strings

const HowItWorks = () => {
  return (
    <div>
      <section className="space-y-2">
        <Typography variant="heading" className="text-foreground">
          {common.howItWorks}
        </Typography>
        <Typography className="text-muted-foreground">
          {common.howItWorksDescription}
        </Typography>
      </section>
      <HowItWorksSection />
    </div>
  )
}

export default HowItWorks
