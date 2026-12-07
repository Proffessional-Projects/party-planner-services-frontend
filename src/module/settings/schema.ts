import { z } from 'zod'

import strings from '@/locales/en.json'
import {
  basePasswordSchema,
  withPhoneValidity,
  withRequiredTrimmedString
} from '@/module/auth/schema'
import { USER_ROLE } from '@/module/common/constants/common'

const { validation } = strings

const baseUpdateProfileSchema = z.object({
  name: z
    .string({ required_error: validation.auth.nameRequired })
    .min(2, validation.auth.nameMinLength),
  email: z
    .string({ required_error: validation.auth.emailRequired })
    .min(1, validation.auth.emailRequired)
    .email(validation.auth.emailInvalid),
  phone: z.string().optional(),
  // used only for validation, not sent to API
  isPhoneValid: z.boolean().optional(),
  businessName: z.string().optional(),
  location: z.object({
    address: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional()
  }),
  verificationId: z.array(z.instanceof(File)).optional(),
  bio: z.string().optional(),
  vendorType: z.string().optional()
})

const customerUpdateProfileSchema = withPhoneValidity(
  withRequiredTrimmedString(
    baseUpdateProfileSchema,
    'phone',
    validation.auth.phoneRequired
  )
)

const vendorUpdateProfileSchema = withPhoneValidity(
  withRequiredTrimmedString(
    withRequiredTrimmedString(
      baseUpdateProfileSchema,
      'phone',
      validation.auth.phoneRequired
    ),
    'businessName',
    validation.auth.nameRequired
  ).superRefine((data, ctx) => {
    const address = data.location?.address
    if (
      !address ||
      typeof address !== 'string' ||
      address.trim().length === 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: validation.auth.addressRequired,
        path: ['location', 'address']
      })
    }
  })
)

export const getUpdateProfileSchema = (role?: USER_ROLE) => {
  return role === USER_ROLE.VENDOR
    ? vendorUpdateProfileSchema
    : customerUpdateProfileSchema
}

export const changePasswordSchema = z
  .object({
    currentPassword: basePasswordSchema,
    newPassword: basePasswordSchema,
    confirmNewPassword: basePasswordSchema
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: validation.auth.passwordsMustMatch,
    path: ['confirmNewPassword']
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: validation.auth.newPasswordMustBeDifferent,
    path: ['newPassword']
  })

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>
export type UpdateProfileFormData = z.infer<typeof baseUpdateProfileSchema>
