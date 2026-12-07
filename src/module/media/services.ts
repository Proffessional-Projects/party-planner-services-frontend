import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  BulkDeleteFilesRequest,
  BulkDeleteFilesResponse,
  BulkPresignDownloadRequest,
  BulkPresignDownloadResponse,
  BulkPresignUploadRequest,
  BulkPresignUploadResponse,
  DeleteFileRequest,
  DeleteFileResponse,
  PresignDownloadRequest,
  PresignDownloadResponse,
  PresignUploadRequest,
  PresignUploadResponse
} from './types'

/**
 * 1. Generate Presigned Upload URL (Single)
 * POST /mediabucket/presign-upload
 */
export const getPresignedUploadUrl = async (
  request: PresignUploadRequest
): Promise<PresignUploadResponse> => {
  const response = await axiosInstance.post<PresignUploadResponse>(
    ENDPOINTS.MEDIA_UPLOAD,
    request,
    { skipSuccessToast: true }
  )
  return response.data
}

/**
 * 2. Generate Presigned Upload URLs (Bulk)
 * POST /mediabucket/presign-upload/bulk
 */
export const getBulkPresignedUploadUrls = async (
  request: BulkPresignUploadRequest
): Promise<BulkPresignUploadResponse> => {
  const response = await axiosInstance.post<BulkPresignUploadResponse>(
    ENDPOINTS.MEDIA_UPLOAD_BULK,
    request,
    { skipSuccessToast: true }
  )
  return response.data
}

/**
 * 3. Generate Presigned Download URL (Single)
 * POST /mediabucket/presign-download
 */
export const getPresignedDownloadUrl = async (
  request: PresignDownloadRequest
): Promise<PresignDownloadResponse> => {
  const response = await axiosInstance.post<PresignDownloadResponse>(
    ENDPOINTS.MEDIA_DOWNLOAD,
    request,
    { skipSuccessToast: true }
  )
  return response.data
}

/**
 * 4. Generate Presigned Download URLs (Bulk)
 * POST /mediabucket/presign-download/bulk
 */
export const getBulkPresignedDownloadUrls = async (
  request: BulkPresignDownloadRequest
): Promise<BulkPresignDownloadResponse> => {
  const response = await axiosInstance.post<BulkPresignDownloadResponse>(
    ENDPOINTS.MEDIA_DOWNLOAD_BULK,
    request,
    { skipSuccessToast: true }
  )
  return response.data
}

/**
 * 5. Delete File
 * DELETE /mediabucket
 */
export const deleteFile = async (
  request: DeleteFileRequest
): Promise<DeleteFileResponse> => {
  const response = await axiosInstance.delete<DeleteFileResponse>(
    ENDPOINTS.MEDIA_DELETE,
    {
      data: request
    }
  )
  return response.data
}

/**
 * 6. Delete Files (Bulk)
 * DELETE /mediabucket/bulk
 */
export const deleteFilesBulk = async (
  request: BulkDeleteFilesRequest
): Promise<BulkDeleteFilesResponse> => {
  const response = await axiosInstance.delete<BulkDeleteFilesResponse>(
    ENDPOINTS.MEDIA_DELETE_BULK,
    {
      data: request
    }
  )
  return response.data
}
