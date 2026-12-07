import type { User } from '@/module/auth/types'
import type { PresignDownloadRequest } from '@/module/media/types'

import type { UpdateProfileFormData } from './schema'
import type { UpdateUserDto } from './types'

const normalizeOptionalString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length ? trimmed : undefined
}

export const patchUser = (
  current: User,
  dto: UpdateUserDto,
  response?: User | null
) => {
  // Prefer server-returned values for changed keys, fallback to dto values.
  const next: User = {
    ...current,
    updatedAt: response?.updatedAt ?? current.updatedAt
  }

  if (dto.name !== undefined) next.name = response?.name ?? dto.name
  if (dto.email !== undefined) next.email = response?.email ?? dto.email
  if (dto.phone !== undefined) next.phone = response?.phone ?? dto.phone
  if (dto.businessName !== undefined)
    next.businessName = response?.businessName ?? dto.businessName
  if (dto.avatar !== undefined) next.avatar = response?.avatar ?? dto.avatar
  if (dto.bio !== undefined) next.bio = response?.bio ?? dto.bio
  if (dto.vendorType !== undefined)
    next.vendorType = response?.vendorType ?? dto.vendorType
  if (dto.verificationId !== undefined)
    next.verificationId = response?.verificationId ?? dto.verificationId
  if (dto.pinLocation !== undefined)
    next.pinLocation = response?.pinLocation ?? dto.pinLocation

  return next
}

interface BuildUpdatePayloadParams {
  values: UpdateProfileFormData
  user: User | null
  avatar?: PresignDownloadRequest | null
  verificationFiles?: PresignDownloadRequest[]
}

export const buildUpdatePayload = async ({
  values,
  user,
  avatar,
  verificationFiles
}: BuildUpdatePayloadParams): Promise<UpdateUserDto> => {
  const updatePayload: UpdateUserDto = {}

  // Handle avatar upload if provided
  if (avatar !== undefined) {
    updatePayload.avatar = avatar
  }

  // Check and add name if changed
  const nextName = normalizeOptionalString(values.name)
  const currentName = normalizeOptionalString(user?.name)
  if (nextName !== undefined && nextName !== currentName) {
    updatePayload.name = nextName
  }

  // Check and add email if changed
  const nextEmail = normalizeOptionalString(values.email)
  const currentEmail = normalizeOptionalString(user?.email)
  if (nextEmail !== undefined && nextEmail !== currentEmail) {
    updatePayload.email = nextEmail
  }

  // Check and add phone if changed
  const nextPhone = normalizeOptionalString(values.phone)
  const currentPhone = normalizeOptionalString(user?.phone)
  if (nextPhone !== undefined && nextPhone !== currentPhone) {
    updatePayload.phone = nextPhone
  }

  // Check and add businessName if changed
  const nextBusinessName = normalizeOptionalString(values.businessName)
  const currentBusinessName = normalizeOptionalString(user?.businessName)
  if (nextBusinessName !== currentBusinessName) {
    updatePayload.businessName = nextBusinessName
  }

  // Check and add bio if changed
  const nextBio = normalizeOptionalString(values.bio)
  const currentBio = normalizeOptionalString(user?.bio)
  if (nextBio !== currentBio) {
    updatePayload.bio = nextBio ?? null
  }

  // Check and add vendorType if changed
  const nextVendorType = normalizeOptionalString(values.vendorType)
  const currentVendorType = normalizeOptionalString(user?.vendorType)
  if (nextVendorType !== currentVendorType) {
    updatePayload.vendorType = nextVendorType ?? null
  }

  // Check and add location if changed
  const nextLatitude = values.location?.latitude
  const nextLongitude = values.location?.longitude
  const nextAddress = values.location?.address

  const hasNextCoordinates = nextLatitude != null && nextLongitude != null
  if (hasNextCoordinates) {
    const hasLocationChanged =
      nextAddress !== user?.pinLocation?.address ||
      nextLatitude !== user?.pinLocation?.latitude ||
      nextLongitude !== user?.pinLocation?.longitude

    if (hasLocationChanged) {
      updatePayload.pinLocation = {
        latitude: nextLatitude,
        longitude: nextLongitude,
        address: nextAddress || undefined
      }
    }
  }

  // Handle verification IDs: use provided verificationFiles
  // If verificationFiles is provided, always update (even if empty array to clear)
  if (verificationFiles !== undefined) {
    updatePayload.verificationId = verificationFiles
  }

  return updatePayload
}

export const hasChanges = (payload: UpdateUserDto): boolean => {
  return Object.keys(payload).length > 0
}
