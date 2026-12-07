import { type ReactElement, useEffect, useState } from 'react'
import {
  type Control,
  Controller,
  type FieldErrors,
  type FieldValues,
  type UseFormReturn
} from 'react-hook-form'

import Dropdown from '@/components/fields/Dropdown'
import AddressAutocomplete from '@/components/fields/GoogleMapAutocomplete'
import { ImageUploadField } from '@/components/fields/ImageUploadField'
import { InputField } from '@/components/fields/InputField'
import PhoneInputField from '@/components/fields/PhoneInputField'
import RadioGroupField from '@/components/fields/RadioGroupField'
import { FIELDS } from '@/module/common/constants/common'
import {
  type FieldGroupConfig,
  type FormFieldConfig,
  type ImageUploadFieldConfig,
  isFieldVisible,
  type LocationFieldConfig,
  type RadioFieldConfig,
  type SelectFieldConfig
} from '@/module/common/form/fieldConfig'

type ExistingImage = { url: string }

export interface FormFieldRendererRuntimeProps {
  imageUpload?: {
    existingImages?: ExistingImage[]
    onExistingImagesChange?: (images: ExistingImage[]) => void
  }
}

interface FormFieldRendererProps<TFormValues extends FieldValues> {
  config: FormFieldConfig<TFormValues>
  control: Control<TFormValues>
  errors: FieldErrors<TFormValues>
  /**
   * Required for some specialized fields (e.g. PhoneInputField).
   * If not provided, those fields will gracefully fall back to basic InputField.
   */
  form?: UseFormReturn<TFormValues>
  runtimeProps?: FormFieldRendererRuntimeProps
  fullSpanClassName?: string
  /**
   * Context for visibility predicates (e.g. listingType, user role)
   */
  context?: unknown
}

export function FormFieldRenderer<TFormValues extends FieldValues>({
  config,
  control,
  errors,
  form,
  runtimeProps,
  fullSpanClassName = 'md:col-span-2',
  context
}: FormFieldRendererProps<TFormValues>) {
  const wrapperClass = config.colSpan === 'full' ? fullSpanClassName : undefined
  const [isPhoneValid, setPhoneValid] = useState<boolean | undefined>(undefined)

  // Sync isPhoneValid with form when it's a phone field
  useEffect(() => {
    if (config.kind === FIELDS.PHONE && form) {
      form.setValue('isPhoneValid' as never, isPhoneValid as never, {
        shouldValidate: true,
        shouldDirty: false,
        shouldTouch: false
      })
    }
  }, [isPhoneValid, config.kind, form])

  // Field renderer functions
  const renderPhoneField = () => {
    if (form) {
      return (
        <PhoneInputField<TFormValues>
          name={config.name}
          label={config.label}
          form={form}
          isPhoneValid={isPhoneValid}
          setPhoneValid={setPhoneValid}
          disabled={config.disabled}
          isRequired={config.isRequired}
          labelClassName={config.labelClassName}
        />
      )
    }

    // Fallback (if form wasn't provided) so UI still renders.
    return (
      <Controller
        name={config.name}
        control={control}
        render={({ field }) => (
          <InputField
            name={String(config.name)}
            label={config.label}
            placeholder={config.placeholder}
            type="tel"
            value={String(field.value ?? '')}
            onChange={field.onChange}
            disabled={config.disabled}
            isRequired={config.isRequired}
            errors={errors}
            labelClassName={config.labelClassName}
          />
        )}
      />
    )
  }

  const renderInputField = () => {
    const inputConfig = config as FormFieldConfig<TFormValues> & {
      inputType?: string
      multiline?: boolean
    }
    const resolvedType =
      config.kind === FIELDS.EMAIL ? 'email' : (inputConfig.inputType ?? 'text')
    const multiline =
      config.kind === FIELDS.TEXTAREA ? true : (inputConfig.multiline ?? false)

    return (
      <Controller
        name={config.name}
        control={control}
        render={({ field }) => (
          <InputField
            name={String(config.name)}
            label={config.label}
            placeholder={config.placeholder}
            type={resolvedType}
            value={String(field.value ?? '')}
            onChange={field.onChange}
            multiline={multiline}
            disabled={config.disabled}
            isRequired={config.isRequired}
            errors={errors}
            min={'min' in config ? config.min : undefined}
            labelClassName={config.labelClassName}
          />
        )}
      />
    )
  }

  const renderLocationField = () => {
    const locationConfig = config as LocationFieldConfig<TFormValues>
    const addressName =
      locationConfig.addressName ?? `${String(locationConfig.name)}.address`

    return (
      <Controller
        name={locationConfig.name}
        control={control}
        render={({ field }) => {
          const value = field.value as
            | { address?: string; latitude?: number; longitude?: number }
            | undefined

          return (
            <AddressAutocomplete
              name={addressName}
              label={locationConfig.label}
              placeholder={locationConfig.placeholder}
              value={value?.address ?? ''}
              onChange={(address) =>
                field.onChange({
                  ...value,
                  address
                })
              }
              errors={errors}
              isRequired={locationConfig.isRequired}
              labelClassName={locationConfig.labelClassName}
              onSelectAddress={(selectedAddress) =>
                field.onChange({
                  address: selectedAddress.address,
                  latitude: selectedAddress.lat,
                  longitude: selectedAddress.lng
                })
              }
            />
          )
        }}
      />
    )
  }

  const renderSelectField = () => {
    const selectConfig = config as SelectFieldConfig<TFormValues>
    const isMulti = Boolean(selectConfig.multiple)

    return (
      <Controller
        name={selectConfig.name}
        control={control}
        render={({ field }) => (
          <Dropdown
            variant="select"
            name={String(selectConfig.name)}
            title={selectConfig.label}
            titleClassName={selectConfig.labelClassName}
            options={selectConfig.options}
            placeholder={selectConfig.placeholder}
            multiple={isMulti}
            disabled={selectConfig.disabled}
            value={
              isMulti
                ? ((Array.isArray(field.value) ? field.value : []) as
                    | string[]
                    | number[])
                : ((field.value as string | number | null | undefined) ?? null)
            }
            onChange={(nextValue) => {
              if (isMulti) {
                field.onChange(nextValue)
                return
              }
              field.onChange(nextValue)
            }}
            isRequired={selectConfig.isRequired}
            errors={errors}
          />
        )}
      />
    )
  }

  const renderRadioField = () => {
    const radioConfig = config as RadioFieldConfig<TFormValues>
    return (
      <Controller
        name={radioConfig.name}
        control={control}
        render={({ field }) => (
          <RadioGroupField
            name={String(radioConfig.name)}
            label={radioConfig.label}
            value={String(field.value ?? '')}
            options={radioConfig.options}
            onChange={field.onChange}
            isRequired={radioConfig.isRequired}
            errors={errors}
            optionClassName={radioConfig.optionClassName}
            labelClassName={radioConfig.labelClassName}
          />
        )}
      />
    )
  }

  const renderImageUploadField = () => {
    const imgConfig = config as ImageUploadFieldConfig<TFormValues>
    const ui = imgConfig.imageUpload
    const existingImages = runtimeProps?.imageUpload?.existingImages
    const onExistingImagesChange =
      runtimeProps?.imageUpload?.onExistingImagesChange

    return (
      <Controller
        name={imgConfig.name}
        control={control}
        render={({ field }) => (
          <ImageUploadField
            name={String(imgConfig.name)}
            label={imgConfig.label}
            files={Array.isArray(field.value) ? field.value : []}
            maxFiles={ui?.maxFiles}
            variant={ui?.variant}
            existingImages={existingImages}
            onExistingImagesChange={onExistingImagesChange}
            onFilesChange={(nextFiles) => field.onChange(nextFiles)}
            isRequired={imgConfig.isRequired}
            errors={errors}
          />
        )}
      />
    )
  }

  // Map-based field renderer lookup (improves maintainability as field types grow)
  const FIELD_RENDERERS: Record<string, () => ReactElement | null> = {
    [FIELDS.PHONE]: renderPhoneField,
    [FIELDS.TEXT]: renderInputField,
    [FIELDS.INPUT]: renderInputField,
    [FIELDS.EMAIL]: renderInputField,
    [FIELDS.TEXTAREA]: renderInputField,
    [FIELDS.LOCATION]: renderLocationField,
    [FIELDS.SELECT]: renderSelectField,
    [FIELDS.RADIO]: renderRadioField,
    [FIELDS.IMAGE_UPLOAD]: renderImageUploadField
  }

  // Memoize field node to avoid recreating on every render
  // Note: Render functions are recreated each render, but memoization still helps
  // when only unrelated props change (e.g., fullSpanClassName, context)
  const renderer = FIELD_RENDERERS[config.kind]
  const fieldNode = renderer ? renderer() : null

  // Check if field should be visible
  if (
    'isVisible' in config &&
    config.isVisible !== undefined &&
    !isFieldVisible(config.isVisible, context)
  ) {
    return null
  }

  if (!fieldNode) return null
  if (config.colSpan === 'full')
    return <div className={wrapperClass}>{fieldNode}</div>

  return <>{fieldNode}</>
}

/**
 * Renders a group of fields with optional grid layout
 */
interface FormFieldGroupProps<
  TFormValues extends FieldValues,
  TContext = unknown
> {
  group: FieldGroupConfig<TFormValues, TContext>
  control: Control<TFormValues>
  errors: FieldErrors<TFormValues>
  form?: UseFormReturn<TFormValues>
  runtimeProps?: FormFieldRendererRuntimeProps
  context?: TContext
}

export function FormFieldGroup<
  TFormValues extends FieldValues,
  TContext = unknown
>({
  group,
  control,
  errors,
  form,
  runtimeProps,
  context
}: FormFieldGroupProps<TFormValues, TContext>) {
  // Check if group should be visible
  if (
    group.isVisible !== undefined &&
    context !== undefined &&
    !isFieldVisible(group.isVisible, context)
  ) {
    return null
  }

  const gridClassName = group.gridClassName ?? 'grid gap-4 md:grid-cols-2'
  const { wrapperClassName } = group

  const fields = group.fields
    .map((field) => {
      // Check individual field visibility
      if (
        'isVisible' in field &&
        field.isVisible !== undefined &&
        context !== undefined &&
        !isFieldVisible(field.isVisible, context)
      ) {
        return null
      }
      return field
    })
    .filter((field): field is FormFieldConfig<TFormValues> => field !== null)

  if (fields.length === 0) return null

  const content = (
    <div className={gridClassName}>
      {fields.map((field) => (
        <FormFieldRenderer
          key={String(field.name)}
          config={field}
          control={control}
          errors={errors}
          form={form}
          runtimeProps={runtimeProps}
          context={context}
        />
      ))}
    </div>
  )

  if (wrapperClassName) {
    return <div className={wrapperClassName}>{content}</div>
  }

  return content
}

/**
 * Renders an array of field configs, automatically handling groups and individual fields
 */
export function FormFieldsRenderer<
  TFormValues extends FieldValues,
  TContext = unknown
>({
  fields,
  control,
  errors,
  form,
  runtimeProps,
  context
}: {
  fields: readonly (
    | FormFieldConfig<TFormValues>
    | FieldGroupConfig<TFormValues, TContext>
  )[]
  control: Control<TFormValues>
  errors: FieldErrors<TFormValues>
  form?: UseFormReturn<TFormValues>
  runtimeProps?: FormFieldRendererRuntimeProps
  context?: TContext
}) {
  return (
    <>
      {fields.map((item, index) => {
        // Check if it's a group
        if ('fields' in item) {
          return (
            <FormFieldGroup<TFormValues, TContext>
              key={item.id ?? `group-${index}`}
              group={item as FieldGroupConfig<TFormValues, TContext>}
              control={control}
              errors={errors}
              form={form}
              runtimeProps={runtimeProps}
              context={context}
            />
          )
        }

        // It's a regular field
        return (
          <FormFieldRenderer
            key={String(item.name)}
            config={item}
            control={control}
            errors={errors}
            form={form}
            runtimeProps={runtimeProps}
            context={context}
          />
        )
      })}
    </>
  )
}

export default FormFieldRenderer
