import type { USER_ROLE } from '@/module/common/constants/common'
import type { PresignDownloadRequest } from '@/module/media/types'

export interface User {
  _id: string
  name: string
  email: string
  phone: string
  role: USER_ROLE
  emailVerified: boolean
  status: string
  provider: string
  verificationId?: PresignDownloadRequest[]
  createdAt: string
  updatedAt: string
  avatar?: PresignDownloadRequest | null
  __v: number
  isAvailable?: boolean
  isProfileCompleted?: boolean
  businessName: string
  pinLocation: PinLocation
  bio?: string | null
  vendorType?: string | null
}

export interface SignInRequest {
  email: string
  password: string
}

export interface SignInResponse {
  token: string
  user: User
  requiresOtpVerification: boolean
  emailVerified: boolean
}

export interface SignInApiResponse {
  data: SignInResponse
}

export interface PinLocation {
  latitude: number
  longitude: number
  address?: string | null
}

export interface SignupRequest {
  fullName: string
  email: string
  password: string
  role: USER_ROLE
  phoneNumber: string
}

export interface VendorOnboardingRequest {
  businessName: string
  pinLocation: PinLocation
  verificationId?: PresignDownloadRequest[]
}

export interface VerifyOtpRequest {
  email: string
  otp: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  email: string
  password: string
  token: string
}

export interface ResetPasswordFormValues {
  password: string
}

export interface VerifyForgotPasswordOtpRequest {
  email: string
  otp: string
}

export interface ResetTokenApiResponse {
  data: {
    resetToken: string
  }
}

export interface ResendOtpRequest {
  email: string
}
