import { z } from 'zod'

import strings from '@/locales/en.json'
import { USER_ROLE } from '@/module/common/constants/common'

import { removeSpacesRegex } from './utils'

const { validation } = strings

export const withRequiredTrimmedString = (
  schema: z.ZodTypeAny,
  key: string,
  message: string
) => {
  return schema.superRefine((data: unknown, ctx) => {
    const value = (data as Record<string, unknown> | null)?.[key]
    if (typeof value !== 'string' || value.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message,
        path: [key]
      })
    }
  })
}

export const withPhoneValidity = (
  schema: z.ZodTypeAny,
  options?: { phoneKey?: string; isPhoneValidKey?: string }
) => {
  const phoneKey = options?.phoneKey ?? 'phone'
  const isPhoneValidKey = options?.isPhoneValidKey ?? 'isPhoneValid'

  return schema.superRefine((data: unknown, ctx) => {
    const record = (data as Record<string, unknown> | null) ?? {}
    const phone = record[phoneKey]
    const isPhoneValid = record[isPhoneValidKey]

    // if empty, let the base schema / required validator handle it
    if (typeof phone !== 'string' || phone.trim().length === 0) return

    // if the phone input field determined it's invalid, surface "invalid" error
    if (isPhoneValid === false) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: validation.auth.phoneInvalid,
        path: [phoneKey]
      })
    }
  })
}

export const emailSchema = z
  .string({ required_error: validation.auth.emailRequired })
  .min(1, validation.auth.emailRequired)
  .email(validation.auth.emailInvalid)
  .transform(removeSpacesRegex)

export const basePasswordSchema = z
  .string()
  .nonempty(validation.auth.passwordRequired)
  .min(8, validation.auth.passwordMinLength)
  .regex(/[a-z]/, validation.auth.passwordLowercase)
  .regex(/[A-Z]/, validation.auth.passwordUppercase)
  .regex(/[0-9]/, validation.auth.passwordNumber)
  .regex(/[^a-zA-Z0-9]/, validation.auth.passwordSpecialChar)

export const loginSchema = z.object({
  email: emailSchema,
  password: basePasswordSchema
})

export const signupSchema = withPhoneValidity(
  z.object({
    fullName: z
      .string({ required_error: validation.auth.nameRequired })
      .refine((val) => val.trim().length >= 2, {
        message: validation.auth.nameRequired
      }),
    email: emailSchema,
    password: basePasswordSchema,
    role: z.nativeEnum(USER_ROLE),
    phone: z
      .string({ required_error: validation.auth.phoneRequired })
      .min(1, validation.auth.phoneRequired),
    // used only for validation, not sent to API
    isPhoneValid: z.boolean().optional()
  })
)

export const forgotPasswordSchema = z.object({
  email: emailSchema
})

export const resetPasswordSchema = z
  .object({
    password: basePasswordSchema,
    confirmPassword: basePasswordSchema
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: validation.auth.passwordsMustMatch,
    path: ['confirmPassword']
  })

export const verifyEmailSchema = z.object({
  otp: z.string().min(1, validation.auth.otpRequired)
})

export const signupOtpSchema = z.object({
  otp: z
    .string({ required_error: validation.auth.otpRequired })
    .min(6, validation.auth.otpLength)
    .max(6, validation.auth.otpLength)
    .regex(/^\d+$/, validation.auth.otpNumbersOnly)
})

export const vendorOnboardingSchema = z.object({
  businessName: z
    .string({ required_error: validation.auth.nameRequired })
    .refine((val) => val.trim().length >= 2, {
      message: validation.auth.nameRequired
    }),
  address: z
    .string({ required_error: validation.auth.addressRequired })
    .min(1, validation.auth.addressRequired),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  verificationId: z
    .array(z.instanceof(File), {
      required_error: validation.auth.imageRequired
    })
    .min(1, validation.auth.imageRequired)
})

export type LoginFormData = z.infer<typeof loginSchema>
export type SignupFormData = z.infer<typeof signupSchema>
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
export type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>
export type SignupOtpFormData = z.infer<typeof signupOtpSchema>
export type VendorOnboardingFormData = z.infer<typeof vendorOnboardingSchema>
