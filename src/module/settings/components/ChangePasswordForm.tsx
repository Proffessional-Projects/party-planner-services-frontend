import React from 'react'
import { type SubmitHandler, useForm } from 'react-hook-form'

import Typography from '@/components/core/Typography'
import FormFieldRenderer from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { zodResolver } from '@hookform/resolvers/zod'

import {
  CHANGE_PASSWORD_DEFAULT_VALUES,
  CHANGE_PASSWORD_FIELDS_CONFIG
} from '../constants'
import { useChangePassword } from '../hooks'
import { type ChangePasswordFormData, changePasswordSchema } from '../schema'

const { settings } = strings

interface ChangePasswordFormProps {
  className?: string
}

export const ChangePasswordForm: React.FC<ChangePasswordFormProps> = ({
  className
}) => {
  const { mutateAsync: changePasswordMutation, isPending: isChangingPassword } =
    useChangePassword()

  const form = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: CHANGE_PASSWORD_DEFAULT_VALUES,
    mode: 'onChange'
  })

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset
  } = form

  const handleFormSubmit: SubmitHandler<ChangePasswordFormData> = async (
    values
  ) => {
    await changePasswordMutation({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword
    })
    // Reset form on success
    reset(CHANGE_PASSWORD_DEFAULT_VALUES)
  }

  return (
    <div
      className={cn(
        'rounded-2xl border border-gray-100 bg-white p-6 shadow-sm',
        className
      )}
    >
      <div className="mb-6 gap-2">
        <Typography
          variant="title"
          className="font-semibold text-party-charcoal"
        >
          {settings.changePassword.title}
        </Typography>
        <Typography className="text-party-gray">
          {settings.changePassword.subtitle}
        </Typography>
      </div>

      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="max-w-md space-y-4"
      >
        {CHANGE_PASSWORD_FIELDS_CONFIG.map((config) => (
          <FormFieldRenderer
            key={String(config.name)}
            config={config}
            control={control}
            errors={errors}
            form={form}
          />
        ))}

        <Button
          type="submit"
          variant="gradient"
          className="w-full"
          isLoading={isChangingPassword}
          disabled={!isDirty || isChangingPassword}
        >
          {settings.changePassword.changePasswordButton}
        </Button>
      </form>
    </div>
  )
}
