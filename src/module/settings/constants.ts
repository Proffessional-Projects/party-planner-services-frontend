import strings from '@/locales/en.json'
import type { User } from '@/module/auth/types'
import {
  FIELDS,
  USER_ROLE,
  VENDOR_TYPE
} from '@/module/common/constants/common'
import {
  defineFormFields,
  type FormFieldConfig
} from '@/module/common/form/fieldConfig'
import type { DropdownOption } from '@/module/common/types'

import type { ChangePasswordFormData, UpdateProfileFormData } from './schema'

const { common, settings, auth } = strings

export type ProfileFieldConfig = FormFieldConfig<UpdateProfileFormData>

export const VENDOR_TYPE_OPTIONS: DropdownOption[] = [
  { label: 'DJ', value: VENDOR_TYPE.DJ },
  { label: 'Catering', value: VENDOR_TYPE.CATERING },
  { label: 'Photographer', value: VENDOR_TYPE.PHOTOGRAPHER },
  { label: 'Decorator', value: VENDOR_TYPE.DECORATOR },
  { label: 'Equipment Rental', value: VENDOR_TYPE.EQUIPMENT_RENTAL },
  { label: 'Entertainment', value: VENDOR_TYPE.ENTERTAINMENT },
  { label: 'Other', value: VENDOR_TYPE.OTHER }
]

export const VENDOR_PROFILE_FIELDS_CONFIG =
  defineFormFields<UpdateProfileFormData>()([
    {
      name: 'name',
      kind: FIELDS.TEXT,
      label: common.fields.fullName,
      placeholder: common.fields.fullName,
      isRequired: true
    },
    {
      name: 'email',
      kind: FIELDS.EMAIL,
      label: common.fields.email,
      disabled: true,
      placeholder: common.fields.email
    },
    {
      name: 'phone',
      kind: FIELDS.PHONE,
      label: common.fields.phone,
      placeholder: auth.placeholders.phone,
      inputType: 'tel',
      isRequired: true
    },
    {
      name: 'businessName',
      kind: FIELDS.INPUT,
      label: settings.profile.businessNameLabel,
      placeholder: settings.profile.businessNamePlaceholder,
      isRequired: true
    },
    {
      name: 'location',
      kind: FIELDS.LOCATION,
      label: settings.profile.locationLabel,
      placeholder: settings.profile.locationPlaceholder,
      isRequired: true
    },
    {
      name: 'vendorType',
      kind: FIELDS.SELECT,
      label: settings.profile.vendorTypeLabel,
      placeholder: settings.profile.vendorTypePlaceholder,
      options: VENDOR_TYPE_OPTIONS
    },
    {
      name: 'bio',
      kind: FIELDS.TEXTAREA,
      colSpan: 'full',
      label: settings.profile.bioLabel,
      placeholder: settings.profile.bioPlaceholder,
      multiline: true
    },
    {
      name: 'verificationId',
      kind: FIELDS.IMAGE_UPLOAD,
      colSpan: 'full',
      label: auth.businessDocumentsOptional,
      placeholder: '',
      isRequired: true,
      imageUpload: {
        maxFiles: 2
      }
    }
  ]) satisfies readonly ProfileFieldConfig[]

export const CUSTOMER_PROFILE_FIELDS_CONFIG =
  defineFormFields<UpdateProfileFormData>()([
    {
      name: 'name',
      kind: FIELDS.TEXT,
      label: common.fields.fullName,
      placeholder: auth.placeholders.fullName,
      isRequired: true
    },
    {
      name: 'email',
      kind: FIELDS.EMAIL,
      label: common.fields.email,
      disabled: true,
      placeholder: common.fields.email,
      isRequired: true
    },
    {
      name: 'phone',
      kind: FIELDS.PHONE,
      label: common.fields.phone,
      placeholder: auth.placeholders.phone,
      inputType: 'tel',
      isRequired: true
    },
    {
      name: 'location',
      kind: FIELDS.LOCATION,
      label: common.fields.address,
      placeholder: common.fields.addressPlaceholder,
      isRequired: false
    },
    {
      name: 'bio',
      kind: FIELDS.TEXTAREA,
      colSpan: 'full',
      label: settings.profile.bioLabel,
      placeholder: settings.profile.bioPlaceholder,
      multiline: true
    }
  ]) satisfies readonly ProfileFieldConfig[]

export const ADMIN_PROFILE_FIELDS_CONFIG =
  defineFormFields<UpdateProfileFormData>()([
    {
      name: 'name',
      kind: FIELDS.TEXT,
      label: common.fields.fullName,
      placeholder: auth.placeholders.fullName,
      isRequired: true
    },
    {
      name: 'email',
      kind: FIELDS.EMAIL,
      label: common.fields.email,
      disabled: true,
      placeholder: common.fields.email,
      isRequired: true
    }
  ]) satisfies readonly ProfileFieldConfig[]

export const getProfileFieldsConfig = (role?: USER_ROLE) => {
  if (role === USER_ROLE.VENDOR) {
    return VENDOR_PROFILE_FIELDS_CONFIG
  }
  if (role === USER_ROLE.ADMIN) {
    return ADMIN_PROFILE_FIELDS_CONFIG
  }
  return CUSTOMER_PROFILE_FIELDS_CONFIG
}

export const PROFILE_FORM_DEFAULT_VALUES = (
  user: User | null
): Partial<UpdateProfileFormData> => {
  return {
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    businessName: user?.businessName ?? '',
    location: {
      address: user?.pinLocation?.address ?? '',
      latitude: user?.pinLocation?.latitude ?? 0,
      longitude: user?.pinLocation?.longitude ?? 0
    },
    verificationId: [],
    bio: user?.bio ?? '',
    vendorType: user?.vendorType ?? ''
  }
}

export const CHANGE_PASSWORD_DEFAULT_VALUES: ChangePasswordFormData = {
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: ''
}

export type ChangePasswordFieldConfig = FormFieldConfig<ChangePasswordFormData>

export const CHANGE_PASSWORD_FIELDS_CONFIG =
  defineFormFields<ChangePasswordFormData>()([
    {
      name: 'currentPassword',
      kind: FIELDS.INPUT,
      label: settings.changePassword.currentPasswordLabel,
      placeholder: settings.changePassword.currentPasswordPlaceholder,
      inputType: 'password',
      isRequired: true
    },
    {
      name: 'newPassword',
      kind: FIELDS.INPUT,
      label: settings.changePassword.newPasswordLabel,
      placeholder: settings.changePassword.newPasswordPlaceholder,
      inputType: 'password',
      isRequired: true
    },
    {
      name: 'confirmNewPassword',
      kind: FIELDS.INPUT,
      label: settings.changePassword.confirmNewPasswordLabel,
      placeholder: settings.changePassword.confirmNewPasswordPlaceholder,
      inputType: 'password',
      isRequired: true
    }
  ]) satisfies readonly ChangePasswordFieldConfig[]
