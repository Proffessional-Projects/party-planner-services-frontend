import { useState } from 'react'
import {
  Controller,
  type FieldValues,
  type Path,
  type UseFormClearErrors,
  type UseFormReturn,
  type UseFormSetValue,
  type UseFormTrigger
} from 'react-hook-form'
import PhoneInput, { type CountryData } from 'react-phone-input-2'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import { validatePhoneNumber } from '@/module/common/utils/common'

import 'react-phone-input-2/lib/style.css'

interface PhoneInputFieldProps<TFieldValues extends FieldValues> {
  name: Path<TFieldValues>
  label: string
  form: UseFormReturn<TFieldValues>
  isPhoneValid?: boolean
  setPhoneValid: (valid: boolean) => void
  disabled?: boolean
  isRequired?: boolean
  labelClassName?: string
  inputClassName?: string
  onCountryChange?: (country: CountryData) => void
}

const getFormHelpers = <TFieldValues extends FieldValues>(
  form: UseFormReturn<TFieldValues>
): {
  setValue: UseFormSetValue<TFieldValues>
  trigger: UseFormTrigger<TFieldValues>
  clearErrors: UseFormClearErrors<TFieldValues>
} => {
  const { setValue, trigger, clearErrors } = form
  return { setValue, trigger, clearErrors }
}

export const PhoneInputField = <TFieldValues extends FieldValues>({
  name,
  label,
  form,
  isPhoneValid,
  setPhoneValid,
  disabled = false,
  isRequired = false,
  labelClassName,
  inputClassName,
  onCountryChange
}: PhoneInputFieldProps<TFieldValues>) => {
  const [, setCurrentCountry] = useState<CountryData | undefined>()
  const {
    control,
    formState: { errors },
    ...formRest
  } = form
  const { setValue, trigger, clearErrors } = getFormHelpers(formRest as never)

  const handleChange = (phoneValue: string, country: CountryData) => {
    setCurrentCountry(country)

    if (phoneValue) {
      const isValid = validatePhoneNumber(phoneValue, country)
      setPhoneValid(isValid)

      setValue(name as Path<TFieldValues>, phoneValue as never, {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true
      })

      if (onCountryChange) {
        onCountryChange(country)
      }

      void trigger(name)
    } else {
      setPhoneValid(true)

      setValue(name as Path<TFieldValues>, '' as never, {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true
      })

      clearErrors(name)
    }
  }

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const error = errors[name]

        return (
          <div className="w-full">
            <Typography
              variant="extraSmall"
              className={cn('mb-1', labelClassName)}
            >
              {label} {isRequired && <span className="text-red-500">*</span>}
            </Typography>

            <PhoneInput
              country="ph"
              enableSearch
              value={(field.value as string) || ''}
              onChange={handleChange}
              onBlur={field.onBlur}
              masks={{ ph: '... ... ....' }}
              inputProps={{
                name: field.name,
                required: true
              }}
              disabled={disabled}
              isValid={isPhoneValid}
              onMount={(_, country: CountryData) => {
                setCurrentCountry(country)
                onCountryChange?.(country)
              }}
              inputClass={cn(
                '!rounded-xl !h-10 text-xs md:text-sm border !w-full pl-12',
                error ? '!border-destructive' : '!border-gray-300',
                inputClassName
              )}
              buttonClass="!border-gray-300 !bg-white"
              containerClass="w-full relative z-20"
              dropdownClass="!z-10 !rounded-xl"
              searchStyle={{
                border: '1px solid',
                borderRadius: '12px',
                padding: '6px 12px'
              }}
              autocompleteSearch
            />

            {error && (
              <Typography variant="verySmall" className="mt-1 text-destructive">
                {String(error.message)}
              </Typography>
            )}
          </div>
        )
      }}
    />
  )
}

export default PhoneInputField
