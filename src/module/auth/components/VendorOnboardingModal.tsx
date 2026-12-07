import React from 'react'
import {
  Controller,
  type SubmitHandler,
  useForm,
  useWatch
} from 'react-hook-form'

import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import AddressAutocomplete from '@/components/fields/GoogleMapAutocomplete'
import { ImageUploadField } from '@/components/fields/ImageUploadField'
import { InputField } from '@/components/fields/InputField'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { VENDOR_ONBOARDING_DEFAULT_VALUES } from '@/module/auth/constant'
import { useVendorOnboarding } from '@/module/auth/hooks'
import {
  type VendorOnboardingFormData,
  vendorOnboardingSchema
} from '@/module/auth/schema'
import { prepareVendorOnboardingPayload } from '@/module/auth/utils'
import { useBulkPresignedUploadUrls } from '@/module/media/hooks'
import { zodResolver } from '@hookform/resolvers/zod'

const { auth, common } = strings

interface VendorOnboardingModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBackToSignIn: () => void
}

export const VendorOnboardingModal: React.FC<VendorOnboardingModalProps> = ({
  open,
  onOpenChange,
  onBackToSignIn
}) => {
  const { mutateAsync, isPending } = useVendorOnboarding()
  const { mutateAsync: getBulkPresignedUrls, isPending: isUploadingFiles } =
    useBulkPresignedUploadUrls()

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm<VendorOnboardingFormData>({
    resolver: zodResolver(vendorOnboardingSchema),
    defaultValues: VENDOR_ONBOARDING_DEFAULT_VALUES,
    mode: 'all',
    shouldFocusError: true
  })

  const documents = useWatch({
    control,
    name: 'verificationId'
  })

  const resetState = () => reset(VENDOR_ONBOARDING_DEFAULT_VALUES)
  const handleClose = () => {
    resetState()
    onOpenChange(false)
  }
  const handleFormSubmit: SubmitHandler<VendorOnboardingFormData> = async (
    values
  ) => {
    const payload = await prepareVendorOnboardingPayload(
      getBulkPresignedUrls,
      values
    )
    const updatedAuth = await mutateAsync(payload)

    if (updatedAuth) {
      handleClose()
    }
  }

  return (
    <Modal
      open={open}
      handleCloseModal={() => onBackToSignIn()}
      disableOutsideClick
      title={auth.vendorOnboardingTitle}
      titleClassName="text-center text-xl md:text-2xl font-bold text-party-charcoal mb-3"
      contentClassName="glass-card max-h-[85vh] overflow-y-auto rounded-xl border-white/20 backdrop-blur-xl sm:max-w-md p-6"
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit(handleFormSubmit)}
        noValidate
      >
        <Typography className="text-center text-sm text-party-gray">
          {auth.vendorOnboardingDescription}
        </Typography>

        <Controller
          name="businessName"
          control={control}
          render={({ field }) => (
            <InputField
              name="businessName"
              label={common.fields.businessName}
              type="text"
              placeholder={auth.placeholders.businessName}
              value={field.value}
              onChange={field.onChange}
              inputClassName="glass-input"
              isRequired
              errors={errors}
            />
          )}
        />

        <Controller
          name="address"
          control={control}
          render={({ field }) => (
            <AddressAutocomplete
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              errors={errors}
              isRequired
              label={common.fields.pinLocation}
              placeholder={auth.placeholders.address}
              onSelectAddress={(selectedAddress) => {
                field.onChange(selectedAddress.address)
                setValue('latitude', selectedAddress.lat, {
                  shouldDirty: true
                })
                setValue('longitude', selectedAddress.lng, {
                  shouldDirty: true
                })
              }}
            />
          )}
        />

        <Controller
          name="verificationId"
          control={control}
          render={({ field }) => (
            <ImageUploadField
              name="verificationId"
              label={auth.businessDocumentsOptional}
              files={documents}
              maxFiles={2}
              onFilesChange={(nextFiles) => field.onChange(nextFiles)}
              isRequired
              errors={errors}
            />
          )}
        />

        <Button
          type="submit"
          variant="gradient"
          className="w-full"
          isLoading={isPending || isUploadingFiles}
        >
          {auth.vendorOnboardingSubmit}
        </Button>
        <Button
          type="button"
          variant="link"
          className="h-fit w-full py-0"
          onClick={onBackToSignIn}
        >
          {auth.backToSignIn}
        </Button>
      </form>
    </Modal>
  )
}

export default VendorOnboardingModal
