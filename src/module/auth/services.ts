import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  ForgotPasswordRequest,
  ResendOtpRequest,
  ResetPasswordRequest,
  ResetTokenApiResponse,
  SignInApiResponse,
  SignInRequest,
  SignInResponse,
  SignupRequest,
  User,
  VendorOnboardingRequest,
  VerifyForgotPasswordOtpRequest,
  VerifyOtpRequest
} from './types'

export const signIn = async (
  data: SignInRequest
): Promise<SignInResponse | null> => {
  const response = await axiosInstance.post<SignInApiResponse>(
    ENDPOINTS.SIGN_IN,
    data
  )

  return response.data?.data
}

export const signUp = async (data: SignupRequest): Promise<boolean> => {
  const response = await axiosInstance.post<boolean>(ENDPOINTS.SIGN_UP, data)

  return response.data
}

export const completeVendorOnboarding = async (
  data: VendorOnboardingRequest
): Promise<User> => {
  const response = await axiosInstance.post<{ data: User }>(
    ENDPOINTS.VENDOR_ONBOARDING,
    data
  )

  return response.data.data
}

export const verifyOtp = async (
  data: VerifyOtpRequest
): Promise<SignInResponse | null> => {
  const response = await axiosInstance.post<SignInApiResponse>(
    ENDPOINTS.VERIFY_SIGNUP_OTP,
    data
  )

  return response.data?.data
}

export const forgotPassword = async (
  data: ForgotPasswordRequest
): Promise<boolean> => {
  const response = await axiosInstance.post<boolean>(
    ENDPOINTS.FORGOT_PASSWORD,
    data
  )

  return response.data
}

export const verifyForgotPasswordOtp = async (
  data: VerifyForgotPasswordOtpRequest
): Promise<ResetTokenApiResponse> => {
  const response = await axiosInstance.post<ResetTokenApiResponse>(
    ENDPOINTS.VERIFY_FORGOT_PASSWORD_OTP,
    data
  )

  return response.data
}

export const resetPassword = async (
  data: ResetPasswordRequest
): Promise<boolean> => {
  const response = await axiosInstance.post<boolean>(
    ENDPOINTS.VERIFY_RESET_PASSWORD,
    data
  )

  return response.data
}

export const resendOtp = async (data: ResendOtpRequest): Promise<boolean> => {
  const response = await axiosInstance.post<boolean>(ENDPOINTS.RESEND_OTP, data)

  return response.data
}
