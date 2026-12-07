import React, { useEffect, useState } from 'react'
import {
  Controller,
  type Path,
  type SubmitHandler,
  useForm
} from 'react-hook-form'
import { Briefcase } from 'lucide-react'

import Dropdown from '@/components/fields/Dropdown'
import { InputField } from '@/components/fields/InputField'
import { PhoneInputField } from '@/components/fields/PhoneInputField'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import {
  ACCOUNT_TYPE_OPTIONS,
  SIGNUP_DEFAULT_VALUES,
  SIGNUP_FIELDS
} from '@/module/auth/constant'
import { useSignup } from '@/module/auth/hooks'
import { type SignupFormData, signupSchema } from '@/module/auth/schema'
import { USER_ROLE } from '@/module/common/constants/common'
import { zodResolver } from '@hookform/resolvers/zod'

const { auth } = strings

interface SignUpFormProps {
  defaultRole?: USER_ROLE
  onSuccess?: (payload: { email: string; role: USER_ROLE }) => void
}

export const SignUpForm: React.FC<SignUpFormProps> = ({
  defaultRole = USER_ROLE.CUSTOMER,
  onSuccess
}) => {
  const { mutateAsync, isPending } = useSignup()
  const [isPhoneValid, setIsPhoneValid] = useState<boolean | undefined>(
    undefined
  )

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      ...SIGNUP_DEFAULT_VALUES,
      role: defaultRole
    },
    mode: 'all',
    shouldFocusError: true
  })

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = form

  const handleFormSubmit: SubmitHandler<SignupFormData> = async (values) => {
    await mutateAsync({
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      role: values.role,
      phoneNumber: values.phone
    })

    if (onSuccess) {
      onSuccess({
        email: values.email,
        role: values.role
      })
    }
  }

  // keep schema's `isPhoneValid` in sync with component-level validation
  useEffect(() => {
    form.setValue('isPhoneValid', isPhoneValid, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true
    })
  }, [form, isPhoneValid])

  const renderField = (field: (typeof SIGNUP_FIELDS)[number]) => {
    if (field.name === 'phone') {
      return (
        <PhoneInputField<SignupFormData>
          key={field.name}
          name="phone"
          label={field.label}
          form={form}
          isPhoneValid={isPhoneValid}
          setPhoneValid={setIsPhoneValid}
        />
      )
    }

    return (
      <Controller
        key={field.name}
        name={field.name as Path<SignupFormData>}
        control={control}
        render={({ field: formField }) => (
          <InputField
            {...field}
            icon={<field.icon className="size-4 text-party-gray" />}
            inputClassName="glass-input"
            value={String(formField.value)}
            onChange={formField.onChange}
            errors={errors}
          />
        )}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {SIGNUP_FIELDS.map(renderField)}

      <Controller
        name="role"
        control={control}
        render={({ field }) => (
          <Dropdown
            variant="select"
            title={auth.accountType}
            options={ACCOUNT_TYPE_OPTIONS}
            value={field.value || USER_ROLE.CUSTOMER}
            onChange={(nextValue) => field.onChange(nextValue)}
            placeholder={auth.chooseRole}
            prefixIcon={<Briefcase className="size-4 text-party-gray" />}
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
        {auth.createAccount}
      </Button>
    </form>
  )
}

export default SignUpForm
