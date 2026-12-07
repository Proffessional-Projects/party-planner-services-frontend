import React from 'react'
import { Controller, type SubmitHandler, useForm } from 'react-hook-form'

import { InputField } from '@/components/fields/InputField'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { SIGNIN_DEFAULT_VALUES, SIGNIN_FIELDS } from '@/module/auth/constant'
import { useLogin } from '@/module/auth/hooks'
import { type LoginFormData, loginSchema } from '@/module/auth/schema'
import type { SignInResponse } from '@/module/auth/types'
import { zodResolver } from '@hookform/resolvers/zod'

const { auth } = strings

interface SignInFormProps {
  onForgotPassword: () => void
  onSuccess?: (auth: SignInResponse) => void
}

export const SignInForm: React.FC<SignInFormProps> = ({
  onForgotPassword,
  onSuccess
}) => {
  const { mutateAsync, isPending } = useLogin()

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: SIGNIN_DEFAULT_VALUES,
    mode: 'all',
    shouldFocusError: true
  })

  const handleFormSubmit: SubmitHandler<LoginFormData> = async (data) => {
    const response = await mutateAsync({
      email: data.email,
      password: data.password
    })

    if (response && onSuccess) {
      onSuccess(response)
    }
  }

  const renderField = (field: (typeof SIGNIN_FIELDS)[number]) => (
    <Controller
      key={field.name}
      name={field.name as keyof LoginFormData}
      control={control}
      render={({ field: formField }) => (
        <InputField
          {...field}
          icon={<field.icon className="size-4 text-party-gray" />}
          inputClassName="glass-input"
          value={formField.value || ''}
          onChange={formField.onChange}
          errors={errors}
        />
      )}
    />
  )

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {SIGNIN_FIELDS.map(renderField)}

      <Button
        type="submit"
        variant="gradient"
        className="w-full"
        isLoading={isSubmitting || isPending}
      >
        {auth.signIn}
      </Button>

      <Button
        type="button"
        variant="link"
        className="mx-auto block h-fit p-0"
        onClick={onForgotPassword}
      >
        {auth.forgotPassword}
      </Button>
    </form>
  )
}

export default SignInForm
