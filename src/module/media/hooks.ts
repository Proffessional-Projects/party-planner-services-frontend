import { useCallback, useEffect, useMemo, useState } from 'react'

import { useMutation, useQuery } from '@tanstack/react-query'

import { FOLDER_NAME } from './constant'
import {
  deleteFile,
  deleteFilesBulk,
  getBulkPresignedDownloadUrls,
  getBulkPresignedUploadUrls,
  getPresignedDownloadUrl,
  getPresignedUploadUrl
} from './services'
import type {
  BulkDeleteFilesRequest,
  BulkPresignDownloadRequest,
  BulkPresignUploadRequest,
  DeleteFileRequest,
  PresignDownloadRequest,
  PresignUploadRequest
} from './types'
import {
  getFileContentType,
  normalizeFolderName,
  processBulkFileUpload,
  processFileUpload
} from './utils'

/**
 * Interface for images with URLs and MediaFile references
 */
interface ListingImageWithMediaFile {
  url: string
  mediaFile: PresignDownloadRequest
}

/**
 * 1. Hook for Generate Presigned Upload URL (Single)
 * POST /mediabucket/presign-upload
 */
export const usePresignedUploadUrl = () => {
  return useMutation({
    mutationFn: (request: PresignUploadRequest) =>
      getPresignedUploadUrl(request)
  })
}

/**
 * 2. Hook for Generate Presigned Upload URLs (Bulk)
 * POST /mediabucket/presign-upload/bulk
 */
export const useBulkPresignedUploadUrls = () => {
  return useMutation({
    mutationFn: (request: BulkPresignUploadRequest) =>
      getBulkPresignedUploadUrls(request)
  })
}

/**
 * 3. Hook for Generate Presigned Download URL (Single)
 * POST /mediabucket/presign-download
 */
export const usePresignedDownloadUrl = () => {
  return useMutation({
    mutationFn: (request: PresignDownloadRequest) =>
      getPresignedDownloadUrl(request)
  })
}

/**
 * 4. Hook for Generate Presigned Download URLs (Bulk)
 * POST /mediabucket/presign-download/bulk
 */
export const useBulkPresignedDownloadUrls = () => {
  return useMutation({
    mutationFn: (request: BulkPresignDownloadRequest) =>
      getBulkPresignedDownloadUrls(request)
  })
}

/**
 * 5. Hook for Delete File
 * DELETE /mediabucket
 */
export const useDeleteFile = () => {
  return useMutation({
    mutationFn: (request: DeleteFileRequest) => deleteFile(request)
  })
}

/**
 * 6. Hook for Delete Files (Bulk)
 * DELETE /mediabucket/bulk
 */
export const useDeleteFilesBulk = () => {
  return useMutation({
    mutationFn: (request: BulkDeleteFilesRequest) => deleteFilesBulk(request)
  })
}

/**
 * Hook for querying a presigned download URL (cached)
 */
export const useFileDownloadUrl = (
  request: PresignDownloadRequest | null,
  enabled = true
) => {
  return useQuery({
    queryKey: ['presigned-download-url', request],
    queryFn: () => getPresignedDownloadUrl(request!),
    enabled: enabled && request !== null
  })
}

/**
 * Hook for querying bulk presigned download URLs (cached)
 */
export const useMultipleFileDownloadUrls = (
  request: BulkPresignDownloadRequest | null,
  enabled = true
) => {
  return useQuery({
    queryKey: ['presigned-download-urls', request],
    queryFn: () => getBulkPresignedDownloadUrls(request!),
    enabled: enabled && request !== null
  })
}

// ==================== Upload Utility Hooks ====================

/**
 * Hook for uploading a single file and returning MediaFile
 */
export const useUploadFileAsMediaFile = () => {
  const { mutateAsync: getPresignedUrl } = usePresignedUploadUrl()

  return useMutation<
    PresignDownloadRequest,
    Error,
    { file: File; folderName?: string; contentType?: string }
  >({
    mutationFn: async ({ file, folderName, contentType }) => {
      const finalFolderName = normalizeFolderName(folderName)
      const fileContentType = contentType || getFileContentType(file)

      const presignResponse = await getPresignedUrl({
        fileName: file.name,
        folderName: finalFolderName,
        contentType: fileContentType
      })

      return processFileUpload(
        file,
        presignResponse,
        finalFolderName,
        fileContentType
      )
    }
  })
}

/**
 * Hook for uploading multiple files and returning MediaFile array
 */
export const useUploadFilesBulkAsMediaFiles = () => {
  const { mutateAsync: getBulkPresignedUrls } = useBulkPresignedUploadUrls()

  return useMutation<
    PresignDownloadRequest[],
    Error,
    { files: File[]; folderName?: string; contentType?: string }
  >({
    mutationFn: async ({ files, folderName, contentType }) => {
      if (files.length === 0) {
        return []
      }

      const finalFolderName = normalizeFolderName(folderName)
      const defaultContentType = contentType || getFileContentType(files[0])
      const fileNames = files.map((file) => file.name)

      const presignResponses = await getBulkPresignedUrls({
        fileNames,
        folderName: finalFolderName,
        contentType: defaultContentType
      })

      return processBulkFileUpload(
        files,
        presignResponses,
        finalFolderName,
        defaultContentType
      )
    }
  })
}

// ==================== Listing Image Management Hook ====================

/**
 * Hook for managing listing images with presigned URLs
 * Handles existing image loading, URL fetching, and state management
 */
export const useListingImages = (initialValues?: {
  images?: (File | PresignDownloadRequest)[]
}) => {
  const isEditing = Boolean(initialValues)

  // Get existing listing MediaFiles
  const existingListingMediaFiles: PresignDownloadRequest[] = useMemo(
    () =>
      initialValues?.images?.filter(
        (img): img is PresignDownloadRequest =>
          typeof img === 'object' && 'fileName' in img && 'folderName' in img
      ) ?? [],
    [initialValues?.images]
  )

  // Fetch presigned URLs for existing listing images
  const { data: listingDownloadUrls } = useMultipleFileDownloadUrls(
    existingListingMediaFiles.length > 0
      ? {
          fileNames: existingListingMediaFiles.map((file) => file.fileName),
          folderName: existingListingMediaFiles[0]?.folderName as
            | FOLDER_NAME
            | undefined
        }
      : null,
    existingListingMediaFiles.length > 0
  )

  // Map MediaFiles to objects with URLs for display
  const getListingImagesWithUrls = useMemo((): ListingImageWithMediaFile[] => {
    if (!listingDownloadUrls || !existingListingMediaFiles.length) {
      return []
    }

    return existingListingMediaFiles.map((mediaFile, index) => ({
      url: listingDownloadUrls[index]?.url || '',
      mediaFile
    }))
  }, [listingDownloadUrls, existingListingMediaFiles])

  const [existingImages, setExistingImages] = useState<
    ListingImageWithMediaFile[]
  >(getListingImagesWithUrls)

  // Update existing images when URLs are fetched
  useEffect(() => {
    if (isEditing && listingDownloadUrls) {
      setExistingImages(getListingImagesWithUrls)
    }
  }, [getListingImagesWithUrls, isEditing, listingDownloadUrls])

  // Convert to format expected by FormFieldRenderer
  const existingImagesForDisplay = useMemo(
    () =>
      existingImages.map((img) => ({
        url: img.url,
        fileName: img.mediaFile.fileName
      })),
    [existingImages]
  )

  // Handle changes from FormFieldRenderer (which removes by index)
  const handleExistingImagesChange = useCallback(
    (images: { url: string }[]): void => {
      // Create a map of URLs to MediaFiles for quick lookup
      const urlToMediaFileMap = new Map(
        existingImages.map((img) => [img.url, img])
      )

      // Find kept images by matching URLs
      const keptImages = images
        .map((newImg) => urlToMediaFileMap.get(newImg.url))
        .filter((img): img is ListingImageWithMediaFile => img !== undefined)

      setExistingImages(keptImages)
    },
    [existingImages]
  )

  return {
    existingImages,
    existingImagesForDisplay,
    existingListingMediaFiles,
    handleExistingImagesChange
  }
}
