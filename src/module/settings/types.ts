import type { PinLocation, User } from '@/module/auth/types'
import type { PresignDownloadRequest } from '@/module/media/types'

export interface UpdateUserDto {
  name?: string
  email?: string
  phone?: string
  businessName?: string
  pinLocation?: PinLocation
  avatar?: PresignDownloadRequest | null
  verificationId?: PresignDownloadRequest[]
  bio?: string | null
  vendorType?: string | null
}

export interface UpdateUserApiResponse {
  data: User
  status: number
  message: string
}

export interface GetUserApiResponse {
  data: User
  status: number
  message: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface ChangePasswordApiResponse {
  data: null
  status: number
  message: string
}
