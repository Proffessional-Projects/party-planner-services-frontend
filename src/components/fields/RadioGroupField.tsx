import { type ReactNode } from 'react'
import type { FieldErrors } from 'react-hook-form'

import Typography from '@/components/core/Typography'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'

export interface RadioOption {
  value: string
  label: ReactNode
  sublabel?: ReactNode
}

interface RadioGroupFieldProps {
  name: string
  label?: string
  value?: string
  options: RadioOption[]
  onChange: (value: string) => void
  isRequired?: boolean
  errors?: FieldErrors
  className?: string
  labelClassName?: string
  optionClassName?: string
}

export const RadioGroupField = ({
  name,
  label,
  value,
  options,
  onChange,
  isRequired,
  errors,
  className,
  labelClassName,
  optionClassName
}: RadioGroupFieldProps) => {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <Typography variant="extraSmall" className={cn('mb-1', labelClassName)}>
          {label} {isRequired && <span className="text-red-500">*</span>}
        </Typography>
      )}

      <RadioGroup
        value={value}
        onValueChange={onChange}
        className="flex flex-col items-start gap-2 sm:flex-row sm:items-center"
        aria-label={name}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex cursor-pointer items-center gap-2 px-0 py-2 text-xs text-party-charcoal sm:px-3 sm:first:px-0',
              {
                'items-start py-0': option.sublabel != null
              }
            )}
          >
            <RadioGroupItem
              value={option.value}
              className={cn({
                'mt-0.5 size-3 [&_svg]:size-2': option.sublabel != null
              })}
            />
            <div className="flex flex-col items-start space-y-0.5">
              <Typography
                variant="extraSmall"
                className={cn('text-party-charcoal', optionClassName)}
              >
                {option.label}
              </Typography>
              {option.sublabel != null && (
                <Typography variant="extraSmall" className="text-party-gray">
                  {option.sublabel}
                </Typography>
              )}
            </div>
          </label>
        ))}
      </RadioGroup>

      {name && errors?.[name]?.message && (
        <Typography variant="verySmall" className="mt-1 text-destructive">
          {String(errors[name]?.message)}
        </Typography>
      )}
    </div>
  )
}

export default RadioGroupField
