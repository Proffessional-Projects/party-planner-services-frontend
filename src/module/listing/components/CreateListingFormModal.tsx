import React, { useMemo } from 'react'

import Modal from '@/components/core/Modal'
import CreateListingForm from '@/module/listing/components/CreateListingForm'
import { LISTING_TYPE } from '@/module/listing/constants/enums'
import { useCreateListing, useUpdateListing } from '@/module/listing/hooks'
import type {
  CreateListingPayload,
  CreateListingResponse
} from '@/module/listing/types'
import {
  buildCreateListingPayload,
  extractListingInitialValues,
  getModalTitle
} from '@/module/listing/utils'
import { FOLDER_NAME } from '@/module/media/constant'
import {
  useBulkPresignedUploadUrls,
  useDeleteFilesBulk
} from '@/module/media/hooks'
import type { PresignDownloadRequest } from '@/module/media/types'
import { getFileContentType, uploadToPresignedUrl } from '@/module/media/utils'

interface CreateListingFormModalProps {
  isOpen: boolean
  onOpenChange: React.Dispatch<React.SetStateAction<boolean>>
  selectedType: LISTING_TYPE | null
  onBackToTypeSelection: () => void
  editingListing?: CreateListingResponse | null
}

const CreateListingFormModal = ({
  isOpen,
  onOpenChange,
  selectedType,
  onBackToTypeSelection,
  editingListing
}: CreateListingFormModalProps) => {
  const {
    mutateAsync: createListingMutation,
    isPending: isCreateListingPending
  } = useCreateListing()
  const {
    mutateAsync: updateListingMutation,
    isPending: isUpdateListingPending
  } = useUpdateListing()
  const { mutateAsync: getBulkPresignedUrls, isPending: isUploadingNewImages } =
    useBulkPresignedUploadUrls()
  const { mutateAsync: deleteFiles } = useDeleteFilesBulk()

  const effectiveType =
    editingListing?.listingType ?? selectedType ?? LISTING_TYPE.SERVICE

  const initialValues = useMemo(
    () =>
      editingListing ? extractListingInitialValues(editingListing) : undefined,
    [editingListing]
  )

  const handleSubmit = async ({
    values,
    images,
    keptExistingImages,
    removedExistingImages
  }: {
    values: CreateListingPayload
    images: File[]
    keptExistingImages: PresignDownloadRequest[]
    removedExistingImages: PresignDownloadRequest[]
  }) => {
    let newImageMediaFiles: PresignDownloadRequest[] = []
    if (images.length > 0) {
      const fileNames = images.map((file) => file.name)
      const defaultContentType = getFileContentType(images[0])

      // Get bulk presigned upload URLs - must succeed before proceeding
      const presignResponses = await getBulkPresignedUrls({
        fileNames,
        folderName: FOLDER_NAME.WORKSPACE,
        contentType: defaultContentType
      })

      // Upload files to S3 using presigned URLs - must succeed before proceeding
      const uploadPromises = presignResponses.map((presignResponse, index) => {
        const fileContentType = images[index].type || defaultContentType
        return uploadToPresignedUrl(
          images[index],
          presignResponse.uploadUrl,
          fileContentType
        )
      })

      await Promise.all(uploadPromises)

      // Map to MediaFile format (response from upload API)
      newImageMediaFiles = presignResponses.map((presignResponse) => ({
        folderName: FOLDER_NAME.WORKSPACE,
        fileName: presignResponse.fileName
      }))
    }

    // Step 3: Combine kept existing images with newly uploaded images
    const allImageMediaFiles: PresignDownloadRequest[] = [
      ...keptExistingImages,
      ...newImageMediaFiles
    ]

    // Step 4: Update/Create listing with combined images
    const payload = buildCreateListingPayload(values, allImageMediaFiles)
    if (editingListing?._id) {
      await updateListingMutation({ id: editingListing._id, payload })
    } else {
      await createListingMutation(payload)
    }

    // Step 5: Delete removed images from S3 ONLY AFTER successful listing API call
    if (removedExistingImages.length > 0) {
      // Group removed files by folderName
      const filesByFolder = removedExistingImages.reduce(
        (acc, file) => {
          const folderName = file.folderName || FOLDER_NAME.WORKSPACE
          if (!acc[folderName]) {
            acc[folderName] = []
          }
          if (file.fileName && typeof file.fileName === 'string') {
            acc[folderName].push(file.fileName)
          }
          return acc
        },
        {} as Record<string, string[]>
      )

      // Delete files grouped by folder - only if previous steps succeeded
      const deletePromises = Object.entries(filesByFolder).map(
        ([folderName, fileNames]) => {
          if (fileNames.length > 0) {
            return deleteFiles({
              fileNames,
              folderName: folderName as FOLDER_NAME
            })
          }
          return Promise.resolve()
        }
      )

      await Promise.all(deletePromises)
    }

    // Only close modal if all steps succeeded
    onOpenChange(false)
  }

  return (
    <Modal
      open={isOpen}
      handleCloseModal={(open) => onOpenChange(open)}
      contentClassName="max-w-4xl my-4 max-h-[85vh] overflow-y-auto"
    >
      <CreateListingForm
        title={getModalTitle(effectiveType)}
        listingType={effectiveType}
        onBack={onBackToTypeSelection}
        onCancel={() => onOpenChange(false)}
        isLoading={
          isCreateListingPending ||
          isUpdateListingPending ||
          isUploadingNewImages
        }
        initialValues={initialValues}
        onSubmitSuccess={handleSubmit}
      />
    </Modal>
  )
}

export default CreateListingFormModal
