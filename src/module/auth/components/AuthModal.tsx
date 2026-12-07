import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import strings from '@/locales/en.json'
import {
  AUTH_MODAL_TITLES,
  AUTH_TABS,
  OtpVerificationType,
  RESET_PASSWORD_STORAGE_KEY
} from '@/module/auth/constant'
import type { SignInResponse } from '@/module/auth/types'
import { USER_ROLE } from '@/module/common/constants/common'
import { removeLocalStorageItem } from '@/module/common/utils/common'

import { useAuthStore } from '../store'

import ForgotPasswordForm from './ForgotPasswordForm'
import OtpVerification from './OtpVerification'
import ResetPasswordForm from './ResetPasswordForm'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'
import VendorOnboardingModal from './VendorOnboardingModal'

const { auth } = strings

interface AuthModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultRole?: USER_ROLE
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onOpenChange,
  defaultRole
}) => {
  const { clearAuth } = useAuthStore()
  const [activeTab, setActiveTab] = useState<AUTH_TABS>(
    defaultRole ? AUTH_TABS.SIGNUP : AUTH_TABS.SIGNIN
  )
  const [otpEmail, setOtpEmail] = useState<string | null>(null)
  const [otpType, setOtpType] = useState<OtpVerificationType | null>(null)
  const [signupRole, setSignupRole] = useState<USER_ROLE | null>(
    defaultRole ?? null
  )
  const [isVendorOnboardingOpen, setVendorOnboardingOpen] = useState(false)

  // When opening with defaultRole (e.g. "Become a Vendor"), show signup tab and set vendor role
  useEffect(() => {
    if (open && defaultRole) {
      setActiveTab(AUTH_TABS.SIGNUP)
      setSignupRole(defaultRole)
    }
  }, [open, defaultRole])

  const handleSignInSuccess = (authResponse: SignInResponse) => {
    const { user, emailVerified } = authResponse

    if (!emailVerified) {
      setOtpEmail(user.email)
      setSignupRole(user.role)
      setOtpType(OtpVerificationType.LOGIN)
      setActiveTab(AUTH_TABS.OTP_VERIFICATION)
      return
    }

    if (user.role === USER_ROLE.VENDOR && user.isProfileCompleted === false) {
      onOpenChange(false)
      setVendorOnboardingOpen(true)
      return
    }

    onOpenChange(false)
  }

  const handleSignUpSuccess = (email: string, role: USER_ROLE) => {
    setOtpEmail(email)
    setSignupRole(role)
    setOtpType(OtpVerificationType.SIGNUP)
    setActiveTab(AUTH_TABS.OTP_VERIFICATION)
  }

  const handleOtpSignupVerified = () => {
    if (signupRole === USER_ROLE.VENDOR) {
      onOpenChange(false)
      setVendorOnboardingOpen(true)
      return
    }

    setActiveTab(AUTH_TABS.SIGNIN)
    onOpenChange(false)
  }

  const handleForgotPasswordVerified = () => {
    setActiveTab(AUTH_TABS.RESET_PASSWORD)
  }

  const handleForgotPasswordOtpRequested = (email: string) => {
    setOtpEmail(email)
    setOtpType(OtpVerificationType.FORGOT_PASSWORD)
    setActiveTab(AUTH_TABS.OTP_VERIFICATION)
  }

  const handleResetPasswordSuccess = () => {
    setOtpEmail(null)
    setOtpType(null)
    setActiveTab(AUTH_TABS.SIGNIN)
    removeLocalStorageItem(RESET_PASSWORD_STORAGE_KEY)
  }

  const handleCloseModal = () => {
    clearAuth()
    removeLocalStorageItem(RESET_PASSWORD_STORAGE_KEY)
    setOtpEmail(null)
    setOtpType(null)
    setSignupRole(defaultRole ?? null)
    setVendorOnboardingOpen(false)
    setActiveTab(defaultRole ? AUTH_TABS.SIGNUP : AUTH_TABS.SIGNIN)
    onOpenChange(false)
  }

  const handleBackToSignInFromOnboarding = () => {
    clearAuth()
    setVendorOnboardingOpen(false)
    setActiveTab(AUTH_TABS.SIGNIN)
    onOpenChange(true)
  }

  return (
    <>
      <Modal
        open={open}
        handleCloseModal={() => handleCloseModal()}
        disableOutsideClick
        title={AUTH_MODAL_TITLES[activeTab]}
        titleClassName="text-center text-2xl font-bold text-party-charcoal"
        contentClassName="glass-card max-h-[85vh] overflow-y-auto rounded-xl border-white/20 backdrop-blur-xl sm:max-w-md p-6"
      >
        <>
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as AUTH_TABS)}
            className="mt-4"
          >
            {[AUTH_TABS.SIGNIN, AUTH_TABS.SIGNUP].includes(activeTab) && (
              <TabsList className="glass-card grid w-full grid-cols-2">
                <TabsTrigger
                  value={AUTH_TABS.SIGNIN}
                  className="data-[state=active]:bg-gradient-primary"
                >
                  {auth.signIn}
                </TabsTrigger>
                <TabsTrigger
                  value={AUTH_TABS.SIGNUP}
                  className="data-[state=active]:bg-gradient-primary"
                >
                  {auth.signUp}
                </TabsTrigger>
              </TabsList>
            )}

            <TabsContent value={AUTH_TABS.SIGNIN} className="space-y-4">
              <SignInForm
                onForgotPassword={() => setActiveTab(AUTH_TABS.FORGOT_PASSWORD)}
                onSuccess={handleSignInSuccess}
              />
            </TabsContent>

            <TabsContent value={AUTH_TABS.SIGNUP} className="space-y-4">
              <SignUpForm
                defaultRole={defaultRole}
                onSuccess={(payload) =>
                  handleSignUpSuccess(payload.email, payload.role)
                }
              />
            </TabsContent>

            <TabsContent
              value={AUTH_TABS.OTP_VERIFICATION}
              className="space-y-4"
            >
              <OtpVerification
                type={otpType ?? OtpVerificationType.SIGNUP}
                email={otpEmail}
                onBackToSignIn={handleBackToSignInFromOnboarding}
                onSignupVerified={handleOtpSignupVerified}
                onForgotPasswordVerified={handleForgotPasswordVerified}
              />
            </TabsContent>

            <TabsContent
              value={AUTH_TABS.FORGOT_PASSWORD}
              className="space-y-4"
            >
              <ForgotPasswordForm
                onBackToSignIn={() => setActiveTab(AUTH_TABS.SIGNIN)}
                onOtpRequested={handleForgotPasswordOtpRequested}
              />
            </TabsContent>

            <TabsContent value={AUTH_TABS.RESET_PASSWORD} className="space-y-4">
              <ResetPasswordForm onSuccess={handleResetPasswordSuccess} />
            </TabsContent>
          </Tabs>

          <Typography
            variant="extraSmall"
            className="mt-6 px-8 text-center text-party-gray"
          >
            {auth.termsAgreement}{' '}
            <Link to="/terms" className="underline">
              {auth.termsOfService}
            </Link>{' '}
            {auth.and}{' '}
            <Link to="/privacy" className="underline">
              {auth.privacyPolicy}
            </Link>
            .
          </Typography>
        </>
      </Modal>

      <VendorOnboardingModal
        open={isVendorOnboardingOpen}
        onOpenChange={setVendorOnboardingOpen}
        onBackToSignIn={handleBackToSignInFromOnboarding}
      />
    </>
  )
}
