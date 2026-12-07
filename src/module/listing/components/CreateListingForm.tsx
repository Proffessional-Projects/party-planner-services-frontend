import { useMemo, useState } from 'react'
import {
  Controller,
  type SubmitHandler,
  useForm,
  useWatch
} from 'react-hook-form'
import { ChevronLeftIcon } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { FormFieldsRenderer } from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { createListingSchema } from '@/module/listing/schema'
import type {
  CreateListingPayload,
  ListingFormContext
} from '@/module/listing/types'
import { useListingImages } from '@/module/media/hooks'
import type { PresignDownloadRequest } from '@/module/media/types'
import { zodResolver } from '@hookform/resolvers/zod'

import { FOLDER_NAME } from '../../media/constant'
import { LISTING_FORM_DEFAULT_VALUES } from '../constants/defaults'
import { LISTING_TYPE } from '../constants/enums'
import { getListingFieldsConfig } from '../form/getListingFieldsConfig'
import { useCategoryAutoSet } from '../hooks'

// Types
interface CreateListingFormProps {
  title: string
  listingType: LISTING_TYPE
  onBack: () => void
  onCancel: () => void
  isLoading: boolean
  initialValues?: Partial<CreateListingPayload>
  onSubmitSuccess: (params: {
    values: CreateListingPayload
    images: File[]
    keptExistingImages: PresignDownloadRequest[]
    removedExistingImages: PresignDownloadRequest[]
  }) => void | Promise<void>
}

const { listing, common } = strings

// Custom hook for managing category and rate type auto-setting

const CreateListingForm = ({
  title,
  listingType,
  onBack,
  onCancel,
  isLoading,
  initialValues,
  onSubmitSuccess
}: CreateListingFormProps) => {
  const isEditing = Boolean(initialValues)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Use custom hook for image management
  const {
    existingImages,
    existingImagesForDisplay,
    existingListingMediaFiles,
    handleExistingImagesChange
  } = useListingImages(initialValues)

  // Create schema with existing images count for validation
  const schema = useMemo(
    () => createListingSchema(listingType, existingImages.length),
    [listingType, existingImages.length]
  )

  const form = useForm<CreateListingPayload>({
    resolver: zodResolver(schema),
    defaultValues: LISTING_FORM_DEFAULT_VALUES(listingType, initialValues),
    mode: 'onSubmit'
  })

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue
  } = form

  // Watch category and rateType for conditional field visibility
  const watchedCategory = useWatch({ control, name: 'category' })
  const rateType = useWatch({ control, name: 'rateType' })

  // Memoize category to avoid unnecessary re-renders
  const category = useMemo(
    () => (Array.isArray(watchedCategory) ? watchedCategory : []),
    [watchedCategory]
  )

  // Extract new file images from form values
  const extractFileImages = (images: unknown[]): File[] => {
    return images.filter((img): img is File => img instanceof File)
  }

  // Get kept existing media files from current existing images
  const getKeptExistingImages = (): PresignDownloadRequest[] => {
    return existingImages.map((img) => img.mediaFile)
  }

  // Get removed existing media files by comparing with kept images
  const getRemovedExistingImages = (
    keptMediaFiles: PresignDownloadRequest[]
  ): PresignDownloadRequest[] => {
    return existingListingMediaFiles.filter(
      (mediaFile) =>
        !keptMediaFiles.some(
          (kept) =>
            kept.fileName === mediaFile.fileName &&
            kept.folderName === mediaFile.folderName
        )
    )
  }

  const handleFormSubmit: SubmitHandler<CreateListingPayload> = async (
    values
  ) => {
    setIsSubmitting(true)
    try {
      const fileImages = extractFileImages((values.images || []) as unknown[])
      const keptExistingImages = getKeptExistingImages()
      const removedExistingImages = getRemovedExistingImages(keptExistingImages)

      // Create payload with images as PresignDownloadRequest[]
      // For new files, create placeholder entries that will be replaced with actual PresignDownloadRequest after upload
      const newImagePlaceholders: PresignDownloadRequest[] = fileImages.map(
        (file) => ({
          fileName: file.name,
          folderName: FOLDER_NAME.WORKSPACE // This will be set properly during upload
        })
      )

      const payloadValues: CreateListingPayload = {
        ...values,
        images: [...keptExistingImages, ...newImagePlaceholders]
      }

      const result = onSubmitSuccess({
        values: payloadValues,
        images: fileImages,
        keptExistingImages,
        removedExistingImages
      })

      if (result && typeof (result as Promise<unknown>).then === 'function') {
        await (result as Promise<void>)
      }
    } catch {
      // Reset loading state on any failure; error is handled by parent (e.g. toast)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Create context with form values for conditional rendering
  const formContext: ListingFormContext = useMemo(
    () => ({
      listingType,
      category,
      rateType: rateType
    }),
    [listingType, category, rateType]
  )

  // Get fields configuration with proper hierarchy (recalculated when context changes)
  const fieldsConfig = useMemo(
    () => getListingFieldsConfig(listingType, formContext, isEditing),
    [listingType, formContext, isEditing]
  )

  // Handle category auto-setting
  useCategoryAutoSet(category, listingType, rateType, setValue)

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="mt-2 space-y-6 overflow-y-auto"
    >
      <div className="flex items-center gap-4">
        {!isEditing && (
          <Button
            type="button"
            variant="ghost"
            onClick={onBack}
            icon={<ChevronLeftIcon className="!size-5" />}
            className="size-7"
            size="icon"
          />
        )}

        <Typography className="text-lg font-semibold text-party-charcoal md:text-xl">
          {isEditing ? listing.form.updateGenericTitle : title}
        </Typography>
      </div>

      {/* Render all fields with automatic hierarchy */}
      <FormFieldsRenderer
        fields={fieldsConfig}
        control={control}
        errors={errors}
        form={form}
        context={formContext}
        runtimeProps={{
          imageUpload: {
            existingImages: existingImagesForDisplay,
            onExistingImagesChange: handleExistingImagesChange
          }
        }}
      />

      {/* Handle category field: ensure single select values are wrapped in arrays */}
      {listingType !== LISTING_TYPE.PACKAGE && (
        <Controller
          name="category"
          control={control}
          render={({ field }) => {
            // Ensure single select values are wrapped in arrays
            if (!Array.isArray(field.value) && field.value) {
              const { value } = field
              if (typeof value === 'string') {
                field.onChange([value])
              }
            }
            return <></>
          }}
        />
      )}

      <div className="flex flex-col gap-3 pt-2 md:flex-row">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onCancel}
        >
          {common.cancel}
        </Button>
        <Button
          type="submit"
          className="w-full"
          isLoading={isSubmitting || isLoading}
          disabled={isSubmitting || isLoading}
        >
          {isEditing
            ? listing.form.updateGenericTitle
            : listing.form.createGenericTitle}
        </Button>
      </div>
    </form>
  )
}

export default CreateListingForm
