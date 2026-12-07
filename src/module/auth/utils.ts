import { FOLDER_NAME } from '@/module/media/constant'
import type {
  BulkPresignUploadRequest,
  BulkPresignUploadResponse,
  PresignDownloadRequest,
  PresignUploadResponse
} from '@/module/media/types'
import { getFileContentType, uploadToPresignedUrl } from '@/module/media/utils'

import type { VendorOnboardingFormData } from './schema'
import type { VendorOnboardingRequest } from './types'

export const removeSpacesRegex = (value: string) =>
  value?.replace(/\s+/g, '') || ''

export const prepareVendorOnboardingPayload = async (
  getBulkPresignedUrls: (
    request: BulkPresignUploadRequest
  ) => Promise<BulkPresignUploadResponse>,
  values: VendorOnboardingFormData
): Promise<VendorOnboardingRequest> => {
  const hasVerificationFiles = values.verificationId.length > 0
  let verificationIds: PresignDownloadRequest[] | undefined

  if (hasVerificationFiles) {
    const files = values.verificationId
    const fileNames = files.map((file) => file.name)
    const defaultContentType = getFileContentType(files[0])

    // Step 1: Get bulk presigned upload URLs
    const presignResponses = await getBulkPresignedUrls({
      fileNames,
      folderName: FOLDER_NAME.PROFILE,
      contentType: defaultContentType
    })

    // Step 2: Upload files to S3 using presigned URLs
    const uploadPromises = presignResponses.map(
      (presignResponse: PresignUploadResponse, index: number) => {
        const fileContentType = files[index].type || defaultContentType
        return uploadToPresignedUrl(
          files[index],
          presignResponse.uploadUrl,
          fileContentType
        )
      }
    )

    await Promise.all(uploadPromises)

    // Step 3: Map to MediaFile format
    verificationIds = presignResponses.map(
      (presignResponse: PresignUploadResponse) => ({
        folderName: FOLDER_NAME.PROFILE,
        fileName: presignResponse.fileName
      })
    )
  }

  const payload: VendorOnboardingRequest = {
    businessName: values.businessName,
    pinLocation: {
      latitude: values.latitude ?? 0,
      longitude: values.longitude ?? 0,
      address: values.address
    },
    ...(verificationIds && { verificationId: verificationIds })
  }

  return payload
}
