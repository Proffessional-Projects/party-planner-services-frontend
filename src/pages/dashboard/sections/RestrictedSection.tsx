import { useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { ROUTES } from '@/routes'

const { common } = strings

export const RestrictedSection = () => {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="inline-flex items-center justify-center rounded-full bg-destructive/10 p-3 text-destructive">
        <ShieldAlert className="size-6 md:size-10" />
      </div>
      <div className="space-y-2">
        <Typography variant="title" className="text-foreground">
          {common.accessRestrictedTitle}
        </Typography>
        <Typography className="max-w-sm text-sm text-muted-foreground md:max-w-md">
          {common.accessRestrictedDescription}
        </Typography>
      </div>
      <Button variant="outline" onClick={() => navigate(ROUTES.HOME)}>
        {common.goToHome}
      </Button>
    </div>
  )
}

export default RestrictedSection
