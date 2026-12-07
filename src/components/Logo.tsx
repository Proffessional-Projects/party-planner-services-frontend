import { cn } from '@/lib/utils'

import logo from '../../public/partygo-logo.png'

interface LogoProps {
  className?: string
  showBeta?: boolean
  logoClassName?: string
}

const Logo = ({ className, showBeta = true, logoClassName }: LogoProps) => {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <img src={logo} alt="PartyGo Logo" className="size-8 rounded-lg" />
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'font-poppins text-lg font-bold text-party-charcoal',
            logoClassName
          )}
        >
          PartyGo
        </span>
        {showBeta && (
          <span className="rounded-full border border-white/20 px-2 py-0.5 text-[10px] text-muted-foreground">
            Beta
          </span>
        )}
      </div>
    </div>
  )
}

export default Logo
