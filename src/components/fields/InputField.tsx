import React, { forwardRef, type ReactNode, useState } from 'react'
import type { FieldErrors } from 'react-hook-form'
import { Eye, EyeOff } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'

// Helper to get nested error from dot-notation path
const getNestedError = (
  errors: FieldErrors | undefined,
  path: string
): { message?: string } | undefined => {
  if (!errors || !path) return undefined
  const parts = path.split('.')
  let current: any = errors
  for (const part of parts) {
    if (current?.[part] === undefined) return undefined
    current = current[part]
  }
  return current
}

interface BaseProps {
  name: string
  label?: string
  errors?: FieldErrors
  prefixIcon?: ReactNode
  postfixIcon?: ReactNode
  icon?: ReactNode
  labelClassName?: string
  multiline?: boolean
  isRequired?: boolean
  inputClassName?: string
}

type InputProps = BaseProps &
  React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>

export const InputField = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      name,
      type = 'text',
      placeholder,
      label,
      className,
      inputClassName,
      disabled = false,
      errors,
      prefixIcon,
      postfixIcon,
      icon,
      labelClassName,
      multiline = false,
      isRequired = false,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false)
    const isPassword = type === 'password'
    const resolvedType = isPassword && showPassword ? 'text' : type
    const resolvedPrefixIcon = icon || prefixIcon

    const fieldError = getNestedError(errors, name)

    const baseClasses = cn(
      'focus:!ring-0 block w-full rounded-xl border border-gray-300 bg-white p-2 text-xs shadow-sm transition-all duration-200 focus:outline-none md:text-sm disabled:pointer-events-none disabled:opacity-50',
      {
        'pl-10': resolvedPrefixIcon,
        'pr-10': postfixIcon || isPassword,
        'border-red-300 focus:border-red-400 focus:ring-red-400': fieldError
      },
      inputClassName || className
    )

    return (
      <div className="w-full">
        {label && (
          <Typography
            variant="extraSmall"
            className={cn('mb-1', labelClassName)}
          >
            {label} {isRequired && <span className="text-red-500">*</span>}
          </Typography>
        )}

        <div className="relative">
          {resolvedPrefixIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              {resolvedPrefixIcon}
            </div>
          )}

          {multiline ? (
            <textarea
              id={name}
              name={name}
              placeholder={placeholder}
              disabled={disabled}
              className={cn(
                'chat-text-area min-h-32 w-full resize-none px-4 py-3',
                baseClasses
              )}
              {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              ref={ref}
              id={name}
              name={name}
              type={resolvedType}
              placeholder={placeholder}
              disabled={disabled}
              className={baseClasses}
              {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-3 flex items-center text-gray-400 transition-colors hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          )}

          {postfixIcon && !isPassword && (
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
              {postfixIcon}
            </div>
          )}
        </div>

        {name && fieldError?.message && (
          <Typography variant="verySmall" className="mt-1 text-destructive">
            {String(fieldError.message)}
          </Typography>
        )}
      </div>
    )
  }
)

InputField.displayName = 'InputField'
