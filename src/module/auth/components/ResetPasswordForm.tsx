import React from 'react'
import { Controller, type SubmitHandler, useForm } from 'react-hook-form'
import { Lock } from 'lucide-react'

import { InputField } from '@/components/fields/InputField'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { RESET_PASSWORD_DEFAULT_VALUES } from '@/module/auth/constant'
import { useResetPassword } from '@/module/auth/hooks'
import {
  type ResetPasswordFormData,
  resetPasswordSchema
} from '@/module/auth/schema'
import { zodResolver } from '@hookform/resolvers/zod'

const { auth, common } = strings

interface ResetPasswordFormProps {
  onSuccess: () => void
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  onSuccess
}) => {
  const { mutateAsync, isPending } = useResetPassword()

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: RESET_PASSWORD_DEFAULT_VALUES,
    mode: 'all',
    shouldFocusError: true
  })

  const handleFormSubmit: SubmitHandler<ResetPasswordFormData> = async (
    data
  ) => {
    const isSuccess = await mutateAsync({ password: data.password })

    if (isSuccess) {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Controller
        name="password"
        control={control}
        render={({ field }) => (
          <InputField
            name="password"
            label={common.fields.password}
            placeholder={auth.placeholders.password}
            type="password"
            icon={<Lock className="size-4 text-party-gray" />}
            inputClassName="glass-input"
            value={field.value || ''}
            onChange={field.onChange}
            errors={errors}
            isRequired
          />
        )}
      />
      <Controller
        name="confirmPassword"
        control={control}
        render={({ field }) => (
          <InputField
            name="confirmPassword"
            label={common.fields.confirmPassword}
            placeholder={auth.placeholders.password}
            type="password"
            icon={<Lock className="size-4 text-party-gray" />}
            inputClassName="glass-input"
            value={field.value || ''}
            onChange={field.onChange}
            errors={errors}
            isRequired
          />
        )}
      />
      <Button
        type="submit"
        variant="gradient"
        className="w-full"
        isLoading={isSubmitting || isPending}
      >
        {auth.resetPassword}
      </Button>
    </form>
  )
}
export default ResetPasswordForm
