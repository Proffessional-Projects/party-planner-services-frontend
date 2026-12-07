import React from 'react'
import { Controller, type SubmitHandler, useForm } from 'react-hook-form'
import { Mail } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { InputField } from '@/components/fields/InputField'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { useForgotPassword } from '@/module/auth/hooks'
import {
  type ForgotPasswordFormData,
  forgotPasswordSchema
} from '@/module/auth/schema'
import { zodResolver } from '@hookform/resolvers/zod'

const { auth, common } = strings

interface ForgotPasswordFormProps {
  onBackToSignIn: () => void
  onOtpRequested: (email: string) => void
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onBackToSignIn,
  onOtpRequested
}) => {
  const { mutateAsync, isPending } = useForgotPassword()

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
    mode: 'all',
    shouldFocusError: true
  })

  const handleFormSubmit: SubmitHandler<ForgotPasswordFormData> = async (
    data
  ) => {
    const isSuccess = await mutateAsync({ email: data.email })

    if (isSuccess) {
      onOtpRequested(data.email)
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <Typography className="text-center text-party-gray">
        {auth.resetPasswordDescription}
      </Typography>

      <Controller
        name="email"
        control={control}
        render={({ field }) => (
          <InputField
            name="email"
            label={common.fields.email}
            placeholder={auth.placeholders.email}
            type="email"
            icon={<Mail className="size-4 text-party-gray" />}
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
        {auth.sendResetLink}
      </Button>

      <Button
        type="button"
        variant="link"
        className="mx-auto block h-fit p-0"
        onClick={onBackToSignIn}
      >
        {auth.backToSignIn}
      </Button>
    </form>
  )
}

export default ForgotPasswordForm
