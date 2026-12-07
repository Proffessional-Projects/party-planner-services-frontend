import React, { useState } from 'react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot
} from '@/components/ui/input-otp'
import strings from '@/locales/en.json'
import { OtpVerificationType } from '@/module/auth/constant'
import {
  useResendOtp,
  useVerifyForgotPasswordOtp,
  useVerifyOtp
} from '@/module/auth/hooks'

import { OTP_VERIFICATION_LENGTH } from '../constant'

const { auth } = strings

interface OtpVerificationProps {
  type: OtpVerificationType
  email: string | null
  onBackToSignIn: () => void
  onSignupVerified: () => void
  onForgotPasswordVerified: () => void
}

export const OtpVerification: React.FC<OtpVerificationProps> = ({
  type,
  email,
  onBackToSignIn,
  onSignupVerified,
  onForgotPasswordVerified
}) => {
  const [otp, setOtp] = useState('')

  const { mutateAsync: verifySignupOtpAsync, isPending: isVerifyingSignup } =
    useVerifyOtp()
  const { mutateAsync: verifyForgotOtpAsync, isPending: isVerifyingForgot } =
    useVerifyForgotPasswordOtp()
  const { mutateAsync: resendOtpAsync, isPending: isResending } = useResendOtp()

  const isVerifying =
    type === OtpVerificationType.FORGOT_PASSWORD
      ? isVerifyingForgot
      : isVerifyingSignup

  const isDisabled =
    otp.length !== OTP_VERIFICATION_LENGTH || !email || isVerifying
  const isResendDisabled = !email || isResending || isVerifying

  const handleVerify = async () => {
    if (!email) return

    if (
      type === OtpVerificationType.SIGNUP ||
      type === OtpVerificationType.LOGIN
    ) {
      // Use the signup/login OTP API for both SIGNUP and LOGIN
      const authResult = await verifySignupOtpAsync({
        email,
        otp
      })

      if (authResult) {
        onSignupVerified()
      }

      return
    }

    // FORGOT PASSWORD flow
    const response = await verifyForgotOtpAsync({
      email,
      otp
    })

    if (response?.data.resetToken) {
      onForgotPasswordVerified()
    }
  }
  const handleResend = async () => {
    if (!email) {
      return
    }

    const isSuccess = await resendOtpAsync({ email })

    if (isSuccess) {
      setOtp('')
    }
  }

  return (
    <div className="space-y-4" data-otp-type={type}>
      <Typography className="text-center text-sm text-party-gray">
        {auth.otpDescription}
      </Typography>

      {email && (
        <Typography
          variant="extraSmall"
          className="text-center text-party-gray"
        >
          {email}
        </Typography>
      )}

      <InputOTP
        maxLength={OTP_VERIFICATION_LENGTH}
        value={otp}
        onChange={(nextValue) => {
          if (/^\d*$/.test(nextValue)) {
            setOtp(nextValue)
          }
        }}
        containerClassName="justify-center overflow-x-hidden"
      >
        <InputOTPGroup className="max-w-full">
          {Array.from({ length: OTP_VERIFICATION_LENGTH }, (_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              className="border border-party-charcoal/40 font-semibold focus-visible:ring-party-charcoal"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>

      {/* <Typography variant="extraSmall" className="text-center text-party-gray">
        {secondsLeft > 0
          ? `${auth.otpWillExpireIn} 00:${secondsLeft
              .toString()
              .padStart(2, '0')}`
          : auth.otpExpiredMessage}
      </Typography> */}

      <div className="space-y-2">
        {type === OtpVerificationType.LOGIN && (
          <div className="flex items-center justify-start gap-2 px-4">
            <Typography
              variant="verySmall"
              className="text-center text-party-gray"
            >
              {auth.haveNotReceivedOtp}
            </Typography>

            <Button
              type="button"
              variant="ghost"
              className="size-fit px-0 !text-xs text-blue-800 hover:bg-transparent hover:text-blue-800 hover:underline"
              disabled={isResendDisabled}
              onClick={handleResend}
            >
              {auth.resendOtp}
            </Button>
          </div>
        )}

        <Button
          type="button"
          variant="gradient"
          className="w-full"
          disabled={isDisabled}
          isLoading={isVerifying}
          onClick={async () => {
            if (!isDisabled) {
              await handleVerify()
            }
          }}
        >
          {auth.verifyOtp}
        </Button>

        <Button
          type="button"
          variant="link"
          className="mx-auto block h-fit p-0"
          onClick={onBackToSignIn}
        >
          {auth.backToSignIn}
        </Button>
      </div>
    </div>
  )
}

export default OtpVerification
