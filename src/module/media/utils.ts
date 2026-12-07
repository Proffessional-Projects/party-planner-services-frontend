import { FOLDER_NAME } from './constant'
import type {
  BulkPresignUploadResponse,
  PresignDownloadRequest,
  PresignUploadResponse
} from './types'

/**
 * Get file content type, defaulting to 'image/png' if not available
 */
export const getFileContentType = (file?: File): string => {
  if (!file) {
    return 'image/png'
  }

  const { type } = file

  if (type && type.trim().length > 0) {
    return type
  }

  return 'image/png'
}

/**
 * Normalize folder name to FOLDER_NAME enum, defaulting to PROFILE
 */
export const normalizeFolderName = (folderName?: string): FOLDER_NAME => {
  if (!folderName?.trim()) {
    return FOLDER_NAME.PROFILE
  }

  const trimmed = folderName.trim().toLowerCase()

  // Check if trimmed value matches any FOLDER_NAME enum value
  if (trimmed === FOLDER_NAME.PROFILE) return FOLDER_NAME.PROFILE
  if (trimmed === FOLDER_NAME.WORKSPACE) return FOLDER_NAME.WORKSPACE
  if (trimmed === FOLDER_NAME.WORKSPACE_BASE) return FOLDER_NAME.WORKSPACE_BASE
  if (trimmed === FOLDER_NAME.ICONS) return FOLDER_NAME.ICONS

  return FOLDER_NAME.PROFILE
}

/**
 * Upload a file to S3 using a presigned URL
 */
export const uploadToPresignedUrl = async (
  file: File,
  presignedUrl: string,
  contentType: string
): Promise<void> => {
  const response = await fetch(presignedUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': contentType
    }
  })

  if (!response.ok) {
    throw new Error(`Failed to upload file: ${response.statusText}`)
  }
}

/**
 * Process presigned upload response and upload file, returning MediaFile
 */
export const processFileUpload = async (
  file: File,
  presignResponse: PresignUploadResponse,
  folderName: FOLDER_NAME,
  contentType: string
): Promise<PresignDownloadRequest> => {
  await uploadToPresignedUrl(file, presignResponse.uploadUrl, contentType)

  return {
    folderName,
    fileName: presignResponse.fileName
  }
}

/**
 * Process bulk presigned upload responses and upload files, returning MediaFile array
 */
export const processBulkFileUpload = async (
  files: File[],
  presignResponses: BulkPresignUploadResponse,
  folderName: FOLDER_NAME,
  defaultContentType: string
): Promise<PresignDownloadRequest[]> => {
  const uploadPromises = presignResponses.map((presignResponse, index) => {
    const fileContentType = files[index].type || defaultContentType
    return uploadToPresignedUrl(
      files[index],
      presignResponse.uploadUrl,
      fileContentType
    )
  })

  await Promise.all(uploadPromises)

  return presignResponses.map((presignResponse) => ({
    folderName,
    fileName: presignResponse.fileName
  }))
}
