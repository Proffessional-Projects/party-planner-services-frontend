import { useCallback, useState } from 'react'
import toast from 'react-hot-toast'

import FAQSection from '@/components/landingPage/FAQSection'
import FeaturedListingsSection from '@/components/landingPage/FeaturedListingsSection'
import HeroSection from '@/components/landingPage/HeroSection'
import HowItWorksSection from '@/components/landingPage/HowItWorksSection'
// import TestimonialsSection from '@/components/landingPage/TestimonialsSection'
import strings from '@/locales/en.json'
import { AuthModal } from '@/module/auth/components/AuthModal'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'

const { becomeAVendor } = strings

const HomePage = () => {
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [defaultRole, setDefaultRole] = useState<USER_ROLE | undefined>(
    undefined
  )
  const { user } = useAuthStore()

  const handleBecomeVendorClick = useCallback(() => {
    if (user?.role === USER_ROLE.CUSTOMER) {
      toast.success(becomeAVendor.customerLogoutToast)
      return
    }
    setDefaultRole(USER_ROLE.VENDOR)
    setShowAuthModal(true)
  }, [user?.role])

  const handleAuthOpenChange = useCallback((open: boolean) => {
    setShowAuthModal(open)
    if (!open) setDefaultRole(undefined)
  }, [])

  return (
    <section className="min-h-screen">
      <HeroSection onBecomeVendorClick={handleBecomeVendorClick} />
      <FeaturedListingsSection />
      <HowItWorksSection onBecomeVendorClick={handleBecomeVendorClick} />
      {/* <TestimonialsSection /> */}
      <FAQSection />
      <AuthModal
        open={showAuthModal}
        onOpenChange={handleAuthOpenChange}
        defaultRole={defaultRole}
      />
    </section>
  )
}

export default HomePage
