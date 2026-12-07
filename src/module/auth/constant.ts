import { Lock, Mail, Phone, User } from 'lucide-react'

import strings from '@/locales/en.json'
import { USER_ROLE } from '@/module/common/constants/common'

const { auth, common } = strings

export const AUTH_STORAGE_KEY = 'auth-storage'
export const RESET_PASSWORD_STORAGE_KEY = 'reset-password-storage'

export const OTP_VERIFICATION_LENGTH = 6
export const OTP_TIMER_SECONDS = 60

export enum AUTH_TABS {
  SIGNIN = 'signin',
  SIGNUP = 'signup',
  FORGOT_PASSWORD = 'forgot-password',
  OTP_VERIFICATION = 'otp-verification',
  RESET_PASSWORD = 'reset-password'
}

export enum OtpVerificationType {
  SIGNUP = 'signup',
  FORGOT_PASSWORD = 'forgot-password',
  LOGIN = 'login'
}

export const AUTH_MODAL_TITLES = {
  [AUTH_TABS.SIGNIN]: auth.modalTitles.signIn,
  [AUTH_TABS.SIGNUP]: auth.modalTitles.signUp,
  [AUTH_TABS.FORGOT_PASSWORD]: auth.forgotPassword,
  [AUTH_TABS.OTP_VERIFICATION]: auth.modalTitles.otpVerification,
  [AUTH_TABS.RESET_PASSWORD]: auth.modalTitles.resetPassword
}

export const ACCOUNT_TYPE_OPTIONS = [
  { label: auth.accountTypes.customer, value: USER_ROLE.CUSTOMER },
  { label: auth.accountTypes.vendor, value: USER_ROLE.VENDOR }
]

export const SIGNIN_DEFAULT_VALUES = {
  email: '',
  password: ''
}

export const RESET_PASSWORD_DEFAULT_VALUES = {
  password: '',
  confirmPassword: ''
}

export const SIGNUP_DEFAULT_VALUES = {
  fullName: '',
  email: '',
  password: '',
  role: USER_ROLE.CUSTOMER,
  phone: ''
}

export const VENDOR_ONBOARDING_DEFAULT_VALUES = {
  businessName: '',
  address: '',
  verificationId: []
}

export const SIGNIN_FIELDS = [
  {
    name: 'email',
    label: common.fields.email,
    type: 'email',
    placeholder: auth.placeholders.email,
    icon: Mail,
    required: true
  },
  {
    name: 'password',
    label: common.fields.password,
    type: 'password',
    placeholder: auth.placeholders.password,
    icon: Lock,
    required: true
  }
]

export const SIGNUP_FIELDS = [
  {
    name: 'fullName',
    label: common.fields.fullName,
    type: 'text',
    placeholder: auth.placeholders.fullName,
    icon: User,
    required: true
  },
  {
    name: 'email',
    label: common.fields.email,
    type: 'email',
    placeholder: auth.placeholders.email,
    icon: Mail,
    required: true
  },
  {
    name: 'password',
    label: common.fields.password,
    type: 'password',
    placeholder: auth.placeholders.password,
    icon: Lock,
    required: true
  },
  {
    name: 'phone',
    label: common.fields.phone,
    type: 'tel',
    placeholder: auth.placeholders.phone,
    icon: Phone,
    required: true
  }
]
