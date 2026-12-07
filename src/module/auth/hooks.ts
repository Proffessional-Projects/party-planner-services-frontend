import { RESET_PASSWORD_STORAGE_KEY } from '@/module/auth/constant'
import {
  completeVendorOnboarding,
  forgotPassword,
  resendOtp,
  resetPassword,
  signIn,
  signUp,
  verifyForgotPasswordOtp,
  verifyOtp
} from '@/module/auth/services'
import {
  getLocalStorageItem,
  removeLocalStorageItem,
  setLocalStorageItem
} from '@/module/common/utils/common'
import { useMutation } from '@tanstack/react-query'

import { useAuthStore } from './store'
import type {
  ForgotPasswordRequest,
  ResendOtpRequest,
  ResetPasswordFormValues,
  ResetPasswordRequest,
  ResetTokenApiResponse,
  SignInRequest,
  SignInResponse,
  SignupRequest,
  User,
  VendorOnboardingRequest,
  VerifyForgotPasswordOtpRequest,
  VerifyOtpRequest
} from './types'

export const useLogin = () => {
  const { setAuthStorage } = useAuthStore()

  return useMutation<SignInResponse | null, Error, SignInRequest>({
    mutationFn: signIn,
    onSuccess: (data) => {
      if (data) {
        setAuthStorage(data)
      }
    }
  })
}

export const useSignup = () => {
  return useMutation<boolean, Error, SignupRequest>({
    mutationFn: signUp
  })
}

export const useVendorOnboarding = () => {
  const { authStorage, setAuthStorage } = useAuthStore()

  return useMutation<User, Error, VendorOnboardingRequest>({
    mutationFn: completeVendorOnboarding,
    onSuccess: (data) => {
      if (data) {
        setAuthStorage({
          token: authStorage?.token ?? '',
          user: data,
          requiresOtpVerification:
            authStorage?.requiresOtpVerification ?? false,
          emailVerified: authStorage?.emailVerified ?? false
        })
      }
    }
  })
}

export const useVerifyOtp = () => {
  const { setAuthStorage } = useAuthStore()

  return useMutation<SignInResponse | null, Error, VerifyOtpRequest>({
    mutationFn: verifyOtp,
    onSuccess: (data) => {
      if (data) {
        setAuthStorage(data)
      }
    }
  })
}

export const useForgotPassword = () => {
  return useMutation<boolean, Error, ForgotPasswordRequest>({
    mutationFn: forgotPassword
  })
}

export const useResendOtp = () => {
  return useMutation<boolean, Error, ResendOtpRequest>({
    mutationFn: resendOtp
  })
}

export const useVerifyForgotPasswordOtp = () => {
  return useMutation<
    ResetTokenApiResponse,
    Error,
    VerifyForgotPasswordOtpRequest
  >({
    mutationFn: verifyForgotPasswordOtp,
    onSuccess: (data, variables) => {
      const token = data.data.resetToken
      if (token) {
        setLocalStorageItem(RESET_PASSWORD_STORAGE_KEY, {
          email: variables.email,
          token
        })
      }
    }
  })
}

export const useResetPassword = () => {
  return useMutation<boolean, Error, ResetPasswordFormValues>({
    mutationFn: async ({ password }) => {
      const stored = getLocalStorageItem<{
        email: string
        token: string
      }>(RESET_PASSWORD_STORAGE_KEY)

      if (!stored?.email || !stored?.token) {
        throw new Error(
          'Reset token is missing. Please restart the reset flow.'
        )
      }

      const payload: ResetPasswordRequest = {
        email: stored.email,
        password,
        token: stored.token
      }

      const response = await resetPassword(payload)

      removeLocalStorageItem(RESET_PASSWORD_STORAGE_KEY)

      return response
    }
  })
}
