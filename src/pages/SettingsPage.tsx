import React from 'react'

import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { USER_ROLE } from '@/module/common/constants/common'
import { ChangePasswordForm } from '@/module/settings/components/ChangePasswordForm'
import { ProfileForm } from '@/module/settings/components/ProfileForm'
import StripeSettingsCard from '@/module/stripe/components/StripeSettingsCard'

const { settings } = strings

const SettingsPage: React.FC = () => {
  const { user } = useAuthStore()
  const showStripe = user?.role === USER_ROLE.VENDOR

  return (
    <div className="flex flex-col gap-6 pb-6">
      <div className="w-full">
        {showStripe ? (
          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            {/* Left Column: Profile and Change Password stacked */}
            <div className="flex flex-col gap-6">
              {/* Profile Information Card */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-6 gap-2">
                  <Typography
                    variant="title"
                    className="font-semibold text-party-charcoal"
                  >
                    {settings.profile.title}
                  </Typography>
                  <Typography className="text-party-gray">
                    {settings.profile.subtitle}
                  </Typography>
                </div>

                <ProfileForm />
              </div>

              {/* Change Password Card */}
              <ChangePasswordForm />
            </div>

            <StripeSettingsCard />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            {/* Profile Information Card */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 gap-2">
                <Typography
                  variant="title"
                  className="font-semibold text-party-charcoal"
                >
                  {settings.profile.title}
                </Typography>
                <Typography className="text-party-gray">
                  {settings.profile.subtitle}
                </Typography>
              </div>

              <ProfileForm />
            </div>

            {/* Change Password Card */}
            <ChangePasswordForm className="h-fit" />
          </div>
        )}
      </div>
    </div>
  )
}

export default SettingsPage
