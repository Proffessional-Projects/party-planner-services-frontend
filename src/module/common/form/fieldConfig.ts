import type { InputHTMLAttributes, ReactNode } from 'react'
import type { FieldValues, Path } from 'react-hook-form'

import { FIELDS } from '@/module/common/constants/common'
import type { DropdownOption } from '@/module/common/types'

export type FieldColSpan = 'full' | 'half'

type VisibilityPredicate<TContext = unknown> =
  | boolean
  | ((context: TContext) => boolean)

export interface BaseFormFieldConfig<
  TFormValues extends FieldValues = FieldValues,
  TContext = unknown
> {
  name: Path<TFormValues>
  kind: FIELDS
  label: string
  placeholder?: string
  colSpan?: FieldColSpan
  isRequired?: boolean
  labelClassName?: string
  isVisible?: VisibilityPredicate<TContext>
  disabled?: boolean
}

export interface InputLikeFieldConfig<
  TFormValues extends FieldValues = FieldValues
> extends Omit<BaseFormFieldConfig<TFormValues>, 'kind'> {
  kind: FIELDS.INPUT | FIELDS.TEXT | FIELDS.EMAIL | FIELDS.TEXTAREA
  inputType?: InputHTMLAttributes<HTMLInputElement>['type']
  multiline?: boolean
  min?: number
}

export interface PhoneFieldConfig<TFormValues extends FieldValues = FieldValues>
  extends Omit<BaseFormFieldConfig<TFormValues>, 'kind'> {
  kind: FIELDS.PHONE
  inputType?: InputHTMLAttributes<HTMLInputElement>['type']
}

export interface SelectFieldConfig<
  TFormValues extends FieldValues = FieldValues
> extends Omit<BaseFormFieldConfig<TFormValues>, 'kind'> {
  kind: FIELDS.SELECT
  options: DropdownOption[]
  multiple?: boolean
}

export interface RadioOption {
  value: string
  label: ReactNode
  sublabel?: ReactNode
}

export interface RadioFieldConfig<TFormValues extends FieldValues = FieldValues>
  extends Omit<BaseFormFieldConfig<TFormValues>, 'kind'> {
  kind: FIELDS.RADIO
  options: RadioOption[]
  optionClassName?: string
}

export interface LocationFieldConfig<
  TFormValues extends FieldValues = FieldValues
> extends Omit<BaseFormFieldConfig<TFormValues>, 'kind'> {
  kind: FIELDS.LOCATION
  /**
   * Input name used by the underlying autocomplete component.
   * Defaults to `${name}.address`.
   */
  addressName?: string
}

export interface ImageUploadUIConfig {
  maxFiles?: number
  variant?: 'compact' | 'panel'
}

export interface ImageUploadFieldConfig<
  TFormValues extends FieldValues = FieldValues
> extends Omit<BaseFormFieldConfig<TFormValues>, 'kind'> {
  kind: FIELDS.IMAGE_UPLOAD
  imageUpload?: ImageUploadUIConfig
}

/**
 * Field group configuration for organizing fields into sections.
 * Groups can contain nested fields and control their layout.
 */
export interface FieldGroupConfig<
  TFormValues extends FieldValues = FieldValues,
  TContext = unknown
> {
  /**
   * Unique identifier for the group (optional, used for filtering/visibility)
   */
  id?: string
  /**
   * Grid layout configuration for the group
   */
  gridClassName?: string
  /**
   * Fields within this group
   */
  fields: readonly FormFieldConfig<TFormValues>[]
  /**
   * Whether this group is visible (can be a function that takes context)
   */
  isVisible?: VisibilityPredicate<TContext>
  /**
   * Wrapper className for the group container
   */
  wrapperClassName?: string
}

export type FormFieldConfig<TFormValues extends FieldValues = FieldValues> =
  | InputLikeFieldConfig<TFormValues>
  | PhoneFieldConfig<TFormValues>
  | SelectFieldConfig<TFormValues>
  | RadioFieldConfig<TFormValues>
  | LocationFieldConfig<TFormValues>
  | ImageUploadFieldConfig<TFormValues>

/**
 * Helper to define field config arrays with strong typing.
 * Usage:
 *   export const FIELDS = defineFormFields<MyFormValues>()([...])
 */
export const defineFormFields =
  <TFormValues extends FieldValues>() =>
  <TFields extends readonly FormFieldConfig<TFormValues>[]>(fields: TFields) =>
    fields

export function isFieldVisible<TContext>(
  isVisible: VisibilityPredicate<TContext> | undefined,
  context: TContext
): boolean {
  if (typeof isVisible === 'function') return isVisible(context)
  if (typeof isVisible === 'boolean') return isVisible
  return true
}
